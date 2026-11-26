import re

from django.utils import timezone
from rest_framework import serializers

from .models import Order, Rider, Vehicle


class OrderCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ['pickup', 'dropoff', 'phone', 'vehicle', 'cod']
        extra_kwargs = {'cod': {'required': False, 'min_value': 0}}

    def validate_phone(self, value):
        if len(re.sub(r'\D', '', value)) < 9:
            raise serializers.ValidationError('Enter a valid phone number.')
        return value.strip()


class OrderPublicSerializer(serializers.ModelSerializer):
    """What anyone with a tracking code may see. No phone number, no cash."""
    rider_name = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['code', 'pickup', 'dropoff', 'vehicle', 'fee', 'status', 'rider_name', 'photo']

    def get_rider_name(self, obj):
        return obj.rider.name if obj.rider else None


class OrderStaffSerializer(serializers.ModelSerializer):
    """For dispatch and the assigned rider."""
    rider_name = serializers.SerializerMethodField()
    time = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'code', 'pickup', 'dropoff', 'phone', 'vehicle', 'fee', 'cod', 'status',
            'rider', 'rider_name', 'got', 'banked', 'photo', 'time',
        ]
        read_only_fields = fields

    def get_rider_name(self, obj):
        return obj.rider.name if obj.rider else None

    def get_time(self, obj):
        return timezone.localtime(obj.created_at).strftime('%H:%M')


class RiderSerializer(serializers.ModelSerializer):
    driver = serializers.CharField(source='user.first_name', read_only=True)
    name = serializers.CharField(read_only=True)

    class Meta:
        model = Rider
        fields = ['id', 'label', 'driver', 'name', 'vehicle']


class RiderApplicationSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='user.first_name', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)

    class Meta:
        model = Rider
        fields = ['id', 'name', 'email']


class ApproveSerializer(serializers.Serializer):
    label = serializers.CharField(max_length=40)
    vehicle = serializers.ChoiceField(choices=Vehicle.choices)


class AssignSerializer(serializers.Serializer):
    rider = serializers.PrimaryKeyRelatedField(
        queryset=Rider.objects.filter(is_active=True), allow_null=True
    )


class DeliverSerializer(serializers.Serializer):
    photo = serializers.ImageField()

    def validate_photo(self, value):
        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError('Photo is too large (max 5 MB).')
        return value


class CashSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=0)