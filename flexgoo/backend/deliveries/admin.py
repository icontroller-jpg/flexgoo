from django.contrib import admin

from .models import Order, Rider


@admin.register(Rider)
class RiderAdmin(admin.ModelAdmin):
    list_display = ('label', 'user', 'vehicle', 'is_active')
    list_filter = ('vehicle', 'is_active')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('code', 'pickup', 'dropoff', 'vehicle', 'status', 'rider', 'fee', 'cod', 'got', 'banked', 'created_at')
    list_filter = ('status', 'vehicle', 'banked')
    search_fields = ('code', 'phone', 'pickup', 'dropoff')
    readonly_fields = ('code', 'fee', 'created_at')