from django.contrib import admin

# Register your models here.

from .models import ClientProfile, Hobby, Food, MovieGenre


admin.site.register(ClientProfile)
admin.site.register(Hobby)
admin.site.register(Food)
admin.site.register(MovieGenre)