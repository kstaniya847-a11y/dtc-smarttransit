from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from geoalchemy2 import Geometry
from app.database import Base


class Bus(Base):
    __tablename__ = "buses"

    id = Column(Integer, primary_key=True, index=True)
    fleet_number = Column(String, unique=True, index=True, nullable=False)
    registration_number = Column(String, unique=True, nullable=False)
    bus_type = Column(String, nullable=False)  # e.g., "AC Low Floor", "Electric", "Non-AC"
    capacity = Column(Integer, nullable=False)
    depot = Column(String, nullable=False)
    status = Column(String, default="AVAILABLE")  # AVAILABLE, SCHEDULED, MAINTENANCE
    maintenance = Column(String, default="GOOD")  # GOOD, NEEDS_SERVICE, UNDER_REPAIR

    schedules = relationship("Schedule", back_populates="bus")


class CrewMember(Base):
    __tablename__ = "crew_members"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)  # DRIVER, CONDUCTOR
    depot = Column(String, nullable=False)
    availability = Column(String, default="AVAILABLE")  # AVAILABLE, ON_DUTY, REST
    shift = Column(String, default="MORNING")  # MORNING, EVENING, NIGHT
    working_hours = Column(Float, default=0.0)
    rest_status = Column(String, default="ADEQUATE")  # ADEQUATE, REQUIRED, VIOLATED
    current_assignment = Column(String, nullable=True)

    schedules = relationship("Schedule", back_populates="crew_member")


class Route(Base):
    __tablename__ = "routes"

    id = Column(String, primary_key=True, index=True)  # e.g., "R42"
    name = Column(String, nullable=False)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    distance_km = Column(Float, nullable=False)
    estimated_time_min = Column(Integer, nullable=False)
    depot = Column(String, nullable=False)
    status = Column(String, default="ACTIVE")
    path_geometry = Column(Geometry(geometry_type="LINESTRING", srid=4326), nullable=True)

    route_stops = relationship("RouteStop", back_populates="route", cascade="all, delete-orphan")
    schedules = relationship("Schedule", back_populates="route")


class Stop(Base):
    __tablename__ = "stops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=True)

    route_stops = relationship("RouteStop", back_populates="stop", cascade="all, delete-orphan")


class RouteStop(Base):
    __tablename__ = "route_stops"

    id = Column(Integer, primary_key=True, index=True)
    route_id = Column(String, ForeignKey("routes.id"), nullable=False)
    stop_id = Column(Integer, ForeignKey("stops.id"), nullable=False)
    stop_sequence = Column(Integer, nullable=False)

    route = relationship("Route", back_populates="route_stops")
    stop = relationship("Stop", back_populates="route_stops")


class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    bus_id = Column(Integer, ForeignKey("buses.id"), nullable=True)
    crew_id = Column(Integer, ForeignKey("crew_members.id"), nullable=True)
    route_id = Column(String, ForeignKey("routes.id"), nullable=True)
    duty_type = Column(String, default="LINKED")  # LINKED, UNLINKED
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    status = Column(String, default="SCHEDULED")  # SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED

    bus = relationship("Bus", back_populates="schedules")
    crew_member = relationship("CrewMember", back_populates="schedules")
    route = relationship("Route", back_populates="schedules")
    conflicts = relationship("Conflict", back_populates="schedule")


class Conflict(Base):
    __tablename__ = "conflicts"

    id = Column(Integer, primary_key=True, index=True)
    schedule_id = Column(Integer, ForeignKey("schedules.id"), nullable=True)
    conflict_type = Column(String, nullable=False)  # OVERLAPPING_DUTY, REST_VIOLATION, BUS_UNAVAILABLE
    severity = Column(String, default="MEDIUM")  # HIGH, MEDIUM, LOW
    description = Column(Text, nullable=False)
    status = Column(String, default="OPEN")  # OPEN, RESOLVED, IGNORED
    created_at = Column(DateTime, default=datetime.utcnow)

    schedule = relationship("Schedule", back_populates="conflicts")