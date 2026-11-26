from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import User
from accounts.serializers import clean_username
from deliveries.models import Rider


class Command(BaseCommand):
    help = 'Create a rider account. The rider signs in with their phone number and PIN.'

    def add_arguments(self, parser):
        parser.add_argument('--name', required=True, help='First name, e.g. Tendai')
        parser.add_argument('--label', required=True, help='Vehicle label, e.g. "Scooter 2"')
        parser.add_argument('--vehicle', required=True, choices=['scooter', 'trike'])
        parser.add_argument('--phone', required=True, help='Used as the login, e.g. 263771234567')
        parser.add_argument('--pin', required=True, help='At least 6 characters')

    @transaction.atomic
    def handle(self, *args, **o):
        username = clean_username(o['phone'])
        if User.objects.filter(username=username).exists():
            raise CommandError(f'A user with phone {username} already exists.')
        try:
            validate_password(o['pin'])
        except ValidationError as e:
            raise CommandError('; '.join(e.messages))

        user = User.objects.create_user(
            username=username, password=o['pin'], first_name=o['name'],
            role=User.Role.RIDER, phone=o['phone'],
        )
        Rider.objects.create(user=user, label=o['label'], vehicle=o['vehicle'])
        self.stdout.write(self.style.SUCCESS(f'Rider created: {o["label"]} · {o["name"]} (login {username})'))