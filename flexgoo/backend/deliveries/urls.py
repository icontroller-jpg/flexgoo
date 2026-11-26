from django.urls import path

from . import views

urlpatterns = [
    path('orders/', views.OrderListCreate.as_view()),
    path('my-orders/', views.MyOrders.as_view()),
    path('orders/<str:code>/', views.OrderAssign.as_view()),
    path('track/<str:code>/', views.TrackOrder.as_view()),
    path('riders/', views.RiderList.as_view()),
    path('riders/<int:pk>/receive-cash/', views.ReceiveCash.as_view()),
    path('my-jobs/', views.MyJobs.as_view()),
    path('my-jobs/<str:code>/<str:action>/', views.JobAction.as_view()),
]