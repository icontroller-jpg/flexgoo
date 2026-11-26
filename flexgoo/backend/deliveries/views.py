from django.db import transaction
from django.db.models import Q, Sum
from django.http import Http404
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import ParseError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from accounts.authentication import OptionalJWTAuthentication
from accounts.permissions import IsDispatch, IsRider
from .models import Order, Rider
from .serializers import (
    ApproveSerializer, AssignSerializer, CashSerializer, DeliverSerializer, OrderCreateSerializer,
    OrderPublicSerializer, OrderStaffSerializer, RiderApplicationSerializer, RiderSerializer,
)

S = Order.Status


def recent(qs):
    """Today's orders, plus anything unfinished or with cash not yet received."""
    today = timezone.localdate()
    return qs.filter(
        Q(created_at__date=today)
        | ~Q(status=S.DELIVERED)
        | Q(status=S.DELIVERED, got__isnull=True)
        | Q(got__gt=0, banked=False)
    )


class OrderListCreate(generics.ListCreateAPIView):
    """POST: anyone can book (a signed-in customer's parcel is linked to them). GET: dispatch only."""
    throttle_scope = 'booking'

    def get_permissions(self):
        return [AllowAny()] if self.request.method == 'POST' else [IsDispatch()]

    def get_authenticators(self):
        # A stale login token must never block a booking
        if self.request.method == 'POST':
            return [OptionalJWTAuthentication()]
        return super().get_authenticators()

    def get_throttles(self):
        return [ScopedRateThrottle()] if self.request.method == 'POST' else []

    def get_queryset(self):
        return recent(Order.objects.select_related('rider__user')).order_by('-id')

    def get_serializer_class(self):
        return OrderCreateSerializer if self.request.method == 'POST' else OrderStaffSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = request.user if request.user.is_authenticated else None
        order = serializer.save(customer=customer)
        return Response(OrderPublicSerializer(order, context={'request': request}).data, status=201)


class MyOrders(generics.ListAPIView):
    """A signed-in customer's own parcels."""
    permission_classes = [IsAuthenticated]
    serializer_class = OrderPublicSerializer

    def get_queryset(self):
        return (
            Order.objects.filter(customer=self.request.user)
            .select_related('rider__user')
            .order_by('-id')[:50]
        )

class OrderAssign(APIView):
    """Dispatch assigns or unassigns a rider."""
    permission_classes = [IsDispatch]

    def patch(self, request, code):
        order = get_object_or_404(Order, code=code.upper())
        serializer = AssignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rider = serializer.validated_data['rider']

        if order.status == S.DELIVERED:
            raise ParseError('This parcel is already delivered.')
        if rider and rider.vehicle != order.vehicle:
            raise ParseError('That rider does not drive the vehicle this parcel needs.')

        order.rider = rider
        order.save(update_fields=['rider'])
        return Response(OrderStaffSerializer(order, context={'request': request}).data)


class TrackOrder(generics.RetrieveAPIView):
    """Public tracking by code."""
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'track'
    serializer_class = OrderPublicSerializer

    def get_object(self):
        return get_object_or_404(
            Order.objects.select_related('rider__user'), code=self.kwargs['code'].upper()
        )


class RiderList(generics.ListAPIView):
    permission_classes = [IsDispatch]
    serializer_class = RiderSerializer
    queryset = Rider.objects.filter(is_active=True).select_related('user').order_by('id')


class RiderApplications(generics.ListAPIView):
    """Riders who signed up with Google and are waiting for dispatch to approve them."""
    permission_classes = [IsDispatch]
    serializer_class = RiderApplicationSerializer
    queryset = Rider.objects.filter(is_active=False, vehicle='').select_related('user').order_by('id')


class ApproveRider(APIView):
    permission_classes = [IsDispatch]

    def post(self, request, pk):
        rider = get_object_or_404(Rider, pk=pk, is_active=False, vehicle='')
        serializer = ApproveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rider.label = serializer.validated_data['label']
        rider.vehicle = serializer.validated_data['vehicle']
        rider.is_active = True
        rider.save()
        return Response(RiderSerializer(rider).data)


class ReceiveCash(APIView):
    """Dispatch confirms it received a rider's cash."""
    permission_classes = [IsDispatch]

    def post(self, request, pk):
        rider = get_object_or_404(Rider, pk=pk)
        qs = Order.objects.filter(rider=rider, got__gt=0, banked=False)
        with transaction.atomic():
            total = qs.aggregate(t=Sum('got'))['t'] or 0
            qs.update(banked=True)
        return Response({'received': total})


class MyJobs(generics.ListAPIView):
    permission_classes = [IsRider]
    serializer_class = OrderStaffSerializer

    def get_queryset(self):
        qs = Order.objects.filter(rider=self.request.user.rider_profile).select_related('rider__user')
        return recent(qs).order_by('id')


class JobAction(APIView):
    """A rider moves their own job forward, one step at a time."""
    permission_classes = [IsRider]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    ACTIONS = {'pickup', 'start', 'deliver', 'cash'}

    def post(self, request, code, action):
        if action not in self.ACTIONS:
            raise Http404

        with transaction.atomic():
            order = get_object_or_404(
                Order.objects.select_for_update(),
                code=code.upper(),
                rider=request.user.rider_profile,
            )

            def require(status):
                if order.status != status:
                    raise ParseError('That step is not available for this parcel right now.')

            if action == 'pickup':
                require(S.BOOKED)
                order.status = S.PICKED_UP
                order.save(update_fields=['status'])

            elif action == 'start':
                require(S.PICKED_UP)
                order.status = S.ON_THE_WAY
                order.save(update_fields=['status'])

            elif action == 'deliver':
                require(S.ON_THE_WAY)
                serializer = DeliverSerializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                order.photo = serializer.validated_data['photo']
                order.status = S.DELIVERED
                order.save(update_fields=['status', 'photo'])

            else:  # cash
                require(S.DELIVERED)
                if order.got is not None:
                    raise ParseError('Cash was already recorded for this parcel.')
                serializer = CashSerializer(data=request.data)
                serializer.is_valid(raise_exception=True)
                order.got = serializer.validated_data['amount']
                order.save(update_fields=['got'])

        return Response(OrderStaffSerializer(order, context={'request': request}).data)