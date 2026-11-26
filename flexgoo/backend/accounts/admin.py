from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from deliveries.models import Rider
from .models import User


class RiderInline(admin.StackedInline):
    model = Rider
    can_delete = False
    extra = 0


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    fieldsets = DjangoUserAdmin.fieldsets + (('FlexGoo', {'fields': ('role', 'phone')}),)
    add_fieldsets = DjangoUserAdmin.add_fieldsets + (
        ('FlexGoo', {'fields': ('first_name', 'role', 'phone')}),
    )
    list_display = ('username', 'first_name', 'role', 'phone', 'is_active')
    list_filter = ('role', 'is_active')
    inlines = [RiderInline]