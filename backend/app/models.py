from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Bus(Base):
    __tablename__ = "buses"

    id = Column(Integer, primary_key=True, index=True)
    fleet_number = Column(String, unique=True, index=True)
    registration_number = Column(String)
    bus_type = Column(String)
    capacity = Column(Integer)
    depot = Column(String)
    status = Column(String, default="AVAILABLE")
    maintenance = Column(String, default="GOOD")

class CrewMember(Base):
    __tablename__ = "crew_members"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, unique=True, index=True)
    name = Column(String)
    role = Column(String)
    depot = Column(String)
    availability = Column(String, default="AVAILABLE")
    shift = Column(String, default="MORNING")
    working_hours = Column(Float, default=0.0)
    rest_status = Column(String, default="ADEQUATE")
    current_assignment = Column(String, nullable=True)

class Stop(Base):
    __tablename__ = "stops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)

class Route(Base):
    __tablename__ = "routes"

    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    origin = Column(String)
    destination = Column(String)
    distance_km = Column(Float)
    estimated_time_min = Column(Integer)
    depot = Column(String)
    status = Column(String, default="ACTIVE")

    route_stops = relationship("RouteStop", back_populates="route")

class RouteStop(Base):
    __tablename__ = "route_stops"

    id = Column(Integer, primary_key=True, index=True)
    route_id = Column(String, ForeignKey("routes.id"))
    stop_id = Column(Integer, ForeignKey("stops.id"))

    route = relationship("Route", back_populates="route_stops")
    stop = relationship("Stop")

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(Integer, primary_key=True, index=True)
    bus_id = Column(Integer, ForeignKey("buses.id"))
    crew_id = Column(Integer, ForeignKey("crew_members.id"))
    route_id = Column(String, ForeignKey("routes.id"))
    duty_type = Column(String, default="LINKED")
    start_time = Column(DateTime)
    end_time = Column(DateTime)
    status = Column(String, default="SCHEDULED")

    bus = relationship("Bus")
    crew_member = relationship("CrewMember")
    route = relationship("Route")

class Conflict(Base):
    __tablename__ = "conflicts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String)
    status = Column(String, default="OPEN")