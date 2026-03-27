from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import User, Book, BookClub, Membership, Meeting, BookReview
from .serializers import (
    UserSerializer, UserRegisterSerializer,
    BookSerializer, BookClubSerializer, BookClubCreateSerializer,
    MembershipSerializer, MeetingSerializer, BookReviewSerializer,
)


class UserViewSet(viewsets.ViewSet):
    def get_permissions(self):
        if self.action == 'register':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(detail=False, methods=['post'], permission_classes=[permissions.AllowAny])
    def register(self, request):
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(
                UserSerializer(user).data,
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get', 'patch'])
    def me(self, request):
        if request.method == 'GET':
            serializer = UserSerializer(request.user)
            return Response(serializer.data)
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def list(self, request):
        if not request.user.is_staff:
            return Response(
                {'detail': 'Admin access required.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)


class BookViewSet(viewsets.ModelViewSet):
    serializer_class = BookSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Book.objects.all().order_by('-created_at')
        q = self.request.query_params.get('q')
        if q:
            queryset = queryset.filter(
                Q(title__icontains=q) | Q(author__icontains=q)
            )
        return queryset


class BookClubViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        public_clubs = BookClub.objects.filter(is_private=False)
        user_private_clubs = BookClub.objects.filter(
            is_private=True, members=request.user
        )
        clubs = (public_clubs | user_private_clubs).distinct().order_by('-created_at')
        serializer = BookClubSerializer(clubs, many=True)
        return Response(serializer.data)

    def create(self, request):
        serializer = BookClubCreateSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            club = serializer.save()
            return Response(BookClubSerializer(club).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def retrieve(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        if club.is_private and not club.members.filter(pk=request.user.pk).exists():
            return Response({'detail': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = BookClubSerializer(club)
        return Response(serializer.data)

    def update(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership = Membership.objects.filter(user=request.user, club=club, role='admin').first()
        if not membership:
            return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = BookClubSerializer(club, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def destroy(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership = Membership.objects.filter(user=request.user, club=club, role='admin').first()
        if not membership:
            return Response({'detail': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

        club.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'])
    def join(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        if club.members.filter(pk=request.user.pk).exists():
            return Response({'detail': 'Already a member.'}, status=status.HTTP_400_BAD_REQUEST)

        current_count = club.members.count()
        if current_count >= club.max_members:
            return Response({'detail': 'Club is full.'}, status=status.HTTP_400_BAD_REQUEST)

        Membership.objects.create(user=request.user, club=club, role='member')
        return Response({'detail': 'Successfully joined the club.'}, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        membership = Membership.objects.filter(user=request.user, club=club).first()
        if not membership:
            return Response({'detail': 'Not a member.'}, status=status.HTTP_400_BAD_REQUEST)

        if membership.role == 'admin' and Membership.objects.filter(club=club, role='admin').count() == 1:
            return Response(
                {'detail': 'Cannot leave. You are the only admin. Transfer admin role first.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership.delete()
        return Response({'detail': 'Successfully left the club.'})

    @action(detail=True, methods=['get'])
    def members(self, request, pk=None):
        try:
            club = BookClub.objects.get(pk=pk)
        except BookClub.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        if club.is_private and not club.members.filter(pk=request.user.pk).exists():
            return Response({'detail': 'Access denied.'}, status=status.HTTP_403_FORBIDDEN)

        memberships = Membership.objects.filter(club=club).select_related('user')
        serializer = MembershipSerializer(memberships, many=True)
        return Response(serializer.data)


class MeetingViewSet(viewsets.ModelViewSet):
    serializer_class = MeetingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = Meeting.objects.filter(
            club__members=self.request.user
        ).select_related('club', 'created_by').order_by('scheduled_at')

        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)

        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def create(self, request, *args, **kwargs):
        club_id = request.data.get('club')
        if club_id:
            membership = Membership.objects.filter(
                user=request.user, club_id=club_id, role='admin'
            ).first()
            if not membership:
                return Response(
                    {'detail': 'Only club admins can create meetings.'},
                    status=status.HTTP_403_FORBIDDEN,
                )
        return super().create(request, *args, **kwargs)
