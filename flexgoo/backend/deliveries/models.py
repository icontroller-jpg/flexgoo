from decimal import Decimal

from django.conf import settings
from django.db import models


class Vehicle(models.TextChoices):
    SCOOTER = 'scooter', 'Electric scooter'
    TRIKE = 'trike', '3-wheeler'


# Delivery fees in USD. The server sets the fee, the client can never choose it.
FEES = {
    Vehicle.SCOOTER: Decimal('3.00'),
    Vehicle.TRIKE: Decimal('12.00'),
}


class Rider(models.Model):
    """is_active=False with no vehicle yet means a pending Google application."""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='rider_profile'
    )
    label = models.CharField(max_length=40, blank=True, help_text='e.g. Scooter 2')
    vehicle = models.CharField(max_length=10, choices=Vehicle.choices, blank=True)
    is_active = models.BooleanField(default=True)

    @property
    def name(self):
        label = self.label or 'New rider'
        first = self.user.first_name
        return f'{label} · {first}' if first else label

    def __str__(self):
        return self.name


class Order(models.Model):
    class Status(models.IntegerChoices):
        BOOKED = 0, 'Booked'
        PICKED_UP = 1, 'Picked up'
        ON_THE_WAY = 2, 'On the way'
        DELIVERED = 3, 'Delivered'

    code = models.CharField(max_length=12, unique=True, null=True, blank=True, editable=False)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name='parcels'
    )
    pickup = models.CharField(max_length=200)
    dropoff = models.CharField(max_length=200)
    phone = models.CharField(max_length=20, help_text='Receiver phone')
    vehicle = models.CharField(max_length=10, choices=Vehicle.choices)
    fee = models.DecimalField(max_digits=8, decimal_places=2, editable=False)
    cod = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    status = models.IntegerField(choices=Status.choices, default=Status.BOOKED)
    rider = models.ForeignKey(Rider, null=True, blank=True, on_delete=models.SET_NULL, related_name='orders')
    got = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    banked = models.BooleanField(default=False)
    photo = models.ImageField(upload_to='pod/%Y/%m/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        creating = self.pk is None
        if creating:
            self.fee = FEES[self.vehicle]
        super().save(*args, **kwargs)
        if creating and not self.code:
            self.code = f'FG-{self.pk:04d}'
            super().save(update_fields=['code'])

    def __str__(self):
        return self.code or f'Order {self.pk}'