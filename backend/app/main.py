import random
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app import models
from app.database import Base, engine, get_db

# Ensure database tables are created
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="DTC SmartTransit AI API",
    description="Automated Bus Scheduling and Route Management System Backend",
    version="1.0.0"
)

# CORS configuration for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Auto-seed database on server start if tables are empty
@app.on_event("startup")
def seed_db_data():
    db = next(get_db())
    if db.query(models.Bus).count() == 0:
        sample_buses = [
            models.Bus(fleet_number="DTC-101", registration_number="DL1PC1234", bus_type="Electric AC", capacity=50, depot="Kashmere Gate Depot", status="AVAILABLE"),
            models.Bus(fleet_number="DTC-102", registration_number="DL1PC5678", bus_type="CNG Non-AC", capacity=60, depot="Anand Vihar Depot", status="SCHEDULED"),
            models.Bus(fleet_number="DTC-103", registration_number="DL1PC9012", bus_type="Electric AC", capacity=50, depot="Kashmere Gate Depot", status="MAINTENANCE"),
        ]
        db.add_all(sample_buses)

    if db.query(models.CrewMember).count() == 0:
        sample_crew = [
            models.CrewMember(employee_id="EMP-001", name="Rajesh Kumar", role="DRIVER", depot="Kashmere Gate Depot", availability="AVAILABLE"),
            models.CrewMember(employee_id="EMP-002", name="Suresh Verma", role="CONDUCTOR", depot="Kashmere Gate Depot", availability="AVAILABLE"),
            models.CrewMember(employee_id="EMP-003", name="Amit Sharma", role="DRIVER", depot="Anand Vihar Depot", availability="ON_DUTY"),
        ]
        db.add_all(sample_crew)

    if db.query(models.Route).count() == 0:
        sample_routes = [
            models.Route(id="R-101", name="Route 101 - Airport Express", origin="Kashmere Gate", destination="IGI Airport", distance_km=28.5, estimated_time_min=65, depot="Kashmere Gate Depot", status="ACTIVE"),
            models.Route(id="R-202", name="Route 202 - Outer Ring", origin="Anand Vihar", destination="Uttam Nagar", distance_km=34.0, estimated_time_min=80, depot="Anand Vihar Depot", status="ACTIVE"),
        ]
        db.add_all(sample_routes)

    db.commit()


# --- Pydantic Schemas ---

class BusCreate(BaseModel):
    fleet_number: str
    registration_number: str
    bus_type: str
    capacity: int
    depot: str
    status: Optional[str] = "AVAILABLE"
    maintenance: Optional[str] = "GOOD"


class BusResponse(BusCreate):
    id: int

    class Config:
        from_attributes = True


class CrewCreate(BaseModel):
    employee_id: str
    name: str
    role: str
    depot: str
    availability: Optional[str] = "AVAILABLE"
    shift: Optional[str] = "MORNING"
    working_hours: Optional[float] = 0.0
    rest_status: Optional[str] = "ADEQUATE"
    current_assignment: Optional[str] = None


class CrewResponse(CrewCreate):
    id: int

    class Config:
        from_attributes = True


class RouteCreate(BaseModel):
    id: str
    name: str
    origin: str
    destination: str
    distance_km: float
    estimated_time_min: int
    depot: str
    status: Optional[str] = "ACTIVE"


class RouteResponse(RouteCreate):
    stops: List[str] = []

    class Config:
        from_attributes = True


class ScheduleCreate(BaseModel):
    bus_id: int
    crew_id: int
    route_id: str
    duty_type: Optional[str] = "LINKED"
    start_time: datetime
    end_time: datetime


class GenerateScheduleRequest(BaseModel):
    duty_type: Optional[str] = "LINKED"


class ConflictResolve(BaseModel):
    action: str


class SimulationRequest(BaseModel):
    scenario_type: str
    scenario_name: Optional[str] = None
    affected_depot: Optional[str] = "Kashmere Gate Depot"
    impact_level: Optional[str] = "MEDIUM"


class AIAssistantRequest(BaseModel):
    prompt: str


# --- ROOT & DASHBOARD ---

@app.get("/")
def read_root():
    return {
        "status": "online",
        "system": "DTC SmartTransit AI Backend",
        "database": "Connected"
    }


@app.get("/api/dashboard")
def get_dashboard_summary(db: Session = Depends(get_db)):
    total_buses = db.query(models.Bus).count()
    scheduled_buses = db.query(models.Bus).filter(models.Bus.status == "SCHEDULED").count()
    maintenance_buses = db.query(models.Bus).filter(models.Bus.status == "MAINTENANCE").count()
    
    available_buses = db.query(models.Bus).filter(models.Bus.status == "AVAILABLE").count()
    if available_buses == 0 and total_buses > (scheduled_buses + maintenance_buses):
        available_buses = total_buses - scheduled_buses - maintenance_buses

    total_crew = db.query(models.CrewMember).count()
    available_crew = db.query(models.CrewMember).filter(models.CrewMember.availability == "AVAILABLE").count()

    active_routes = db.query(models.Route).filter(models.Route.status == "ACTIVE").count()
    today_trips = db.query(models.Schedule).count()
    open_conflicts = db.query(models.Conflict).filter(models.Conflict.status == "OPEN").count()

    return {
        "total_buses": total_buses,
        "available_buses": available_buses,
        "scheduled_buses": scheduled_buses,
        "maintenance_buses": maintenance_buses,
        "total_crew": total_crew,
        "available_crew": available_crew,
        "active_routes": active_routes,
        "today_trips": today_trips,
        "scheduling_conflicts": open_conflicts
    }


# --- BUS ENDPOINTS ---

@app.get("/api/buses", response_model=List[BusResponse])
def get_buses(db: Session = Depends(get_db)):
    return db.query(models.Bus).all()


@app.post("/api/buses", response_model=BusResponse, status_code=status.HTTP_201_CREATED)
def create_bus(bus: BusCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Bus).filter(models.Bus.fleet_number == bus.fleet_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Fleet number already exists")

    new_bus = models.Bus(**bus.model_dump())
    db.add(new_bus)
    db.commit()
    db.refresh(new_bus)
    return new_bus


@app.get("/api/buses/{bus_id}", response_model=BusResponse)
def get_bus_by_id(bus_id: int, db: Session = Depends(get_db)):
    bus = db.query(models.Bus).filter(models.Bus.id == bus_id).first()
    if not bus:
        raise HTTPException(status_code=404, detail="Bus not found")
    return bus


# --- CREW ENDPOINTS ---

@app.get("/api/crew", response_model=List[CrewResponse])
def get_crew(db: Session = Depends(get_db)):
    return db.query(models.CrewMember).all()


@app.post("/api/crew", response_model=CrewResponse, status_code=status.HTTP_201_CREATED)
def create_crew_member(crew: CrewCreate, db: Session = Depends(get_db)):
    existing = db.query(models.CrewMember).filter(models.CrewMember.employee_id == crew.employee_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Employee ID already exists")

    new_crew = models.CrewMember(**crew.model_dump())
    db.add(new_crew)
    db.commit()
    db.refresh(new_crew)
    return new_crew


@app.get("/api/crew/{crew_id}", response_model=CrewResponse)
def get_crew_by_id(crew_id: int, db: Session = Depends(get_db)):
    crew_member = db.query(models.CrewMember).filter(models.CrewMember.id == crew_id).first()
    if not crew_member:
        raise HTTPException(status_code=404, detail="Crew member not found")
    return crew_member


# --- ROUTE ENDPOINTS ---

@app.get("/api/routes", response_model=List[RouteResponse])
def get_routes(db: Session = Depends(get_db)):
    routes = db.query(models.Route).all()
    result = []
    for r in routes:
        stops_list = [rs.stop.name for rs in r.route_stops] if r.route_stops else [r.origin, r.destination]
        result.append(
            RouteResponse(
                id=r.id,
                name=r.name,
                origin=r.origin,
                destination=r.destination,
                distance_km=r.distance_km,
                estimated_time_min=r.estimated_time_min,
                depot=r.depot,
                status=r.status,
                stops=stops_list
            )
        )
    return result


@app.post("/api/routes", response_model=RouteResponse, status_code=status.HTTP_201_CREATED)
def create_route(route: RouteCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Route).filter(models.Route.id == route.id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Route ID already exists")

    new_route = models.Route(**route.model_dump())
    db.add(new_route)
    db.commit()
    db.refresh(new_route)
    return RouteResponse(
        id=new_route.id,
        name=new_route.name,
        origin=new_route.origin,
        destination=new_route.destination,
        distance_km=new_route.distance_km,
        estimated_time_min=new_route.estimated_time_min,
        depot=new_route.depot,
        status=new_route.status,
        stops=[new_route.origin, new_route.destination]
    )


# --- SCHEDULE ENDPOINTS ---

@app.get("/api/schedules")
def get_schedules(db: Session = Depends(get_db)):
    schedules = db.query(models.Schedule).all()
    conductors = db.query(models.CrewMember).filter(models.CrewMember.role == "CONDUCTOR").all()

    result = []
    for idx, s in enumerate(schedules):
        driver_name = s.crew_member.name if (s.crew_member and s.crew_member.name) else f"Driver #{s.crew_id}"

        conductor_obj = conductors[idx % len(conductors)] if conductors else None
        conductor_name = conductor_obj.name if conductor_obj else "Suresh Verma"

        trip_val = f"TRIP-{s.id:03d}"
        bus_val = s.bus.fleet_number if s.bus else f"Bus #{s.bus_id}"
        route_val = s.route.name if s.route else (s.route_id if s.route_id else "R-100")

        formatted_time = (
            f"{s.start_time.strftime('%I:%M %p')} - {s.end_time.strftime('%I:%M %p')}"
            if (s.start_time and s.end_time)
            else ""
        )

        result.append({
            "id": s.id,
            "trip_id": trip_val,
            "trip": trip_val,
            "bus_id": s.bus_id,
            "bus_number": bus_val,
            "bus": bus_val,
            "route_id": s.route_id,
            "route_name": route_val,
            "route": route_val,
            "crew_id": s.crew_id,
            "driver": driver_name,
            "driver_name": driver_name,
            "conductor": conductor_name,
            "conductor_name": conductor_name,
            "duty_type": s.duty_type,
            "start_time": s.start_time.isoformat() if s.start_time else "",
            "end_time": s.end_time.isoformat() if s.end_time else "",
            "time": formatted_time,
            "status": s.status,
        })
    return result


@app.post("/api/schedules", status_code=status.HTTP_201_CREATED)
def create_schedule(schedule: ScheduleCreate, db: Session = Depends(get_db)):
    bus = db.query(models.Bus).filter(models.Bus.id == schedule.bus_id).first()
    if not bus:
        raise HTTPException(status_code=404, detail="Selected bus not found")

    crew = db.query(models.CrewMember).filter(models.CrewMember.id == schedule.crew_id).first()
    if not crew:
        raise HTTPException(status_code=404, detail="Selected crew member not found")

    route = db.query(models.Route).filter(models.Route.id == schedule.route_id).first()
    if not route:
        raise HTTPException(status_code=404, detail="Selected route not found")

    new_schedule = models.Schedule(
        bus_id=schedule.bus_id,
        crew_id=schedule.crew_id,
        route_id=schedule.route_id,
        duty_type=schedule.duty_type,
        start_time=schedule.start_time,
        end_time=schedule.end_time,
        status="SCHEDULED"
    )
    db.add(new_schedule)
    db.commit()
    db.refresh(new_schedule)

    return {"message": "Schedule created successfully", "id": new_schedule.id}


@app.post("/api/schedules/generate")
def generate_schedules(payload: Optional[GenerateScheduleRequest] = None, db: Session = Depends(get_db)):
    duty_type = payload.duty_type if payload and payload.duty_type else "LINKED"

    db.query(models.Schedule).delete()
    db.commit()

    buses = db.query(models.Bus).all()
    drivers = db.query(models.CrewMember).filter(models.CrewMember.role == "DRIVER").all()
    routes = db.query(models.Route).all()

    if not buses or not drivers or not routes:
        raise HTTPException(status_code=400, detail="Missing buses, drivers, or routes in DB.")

    created_schedules = []
    base_time = datetime.now()
    driver_free_at = {driver.id: base_time for driver in drivers}
    total_trips = max(len(buses), 6)

    for i in range(total_trips):
        driver = drivers[i % len(drivers)]

        if duty_type == "LINKED":
            bus = buses[i % len(buses)]
            route = routes[i % len(routes)]
            start_time = driver_free_at[driver.id]
            end_time = start_time + timedelta(hours=2, minutes=30)
            driver_free_at[driver.id] = end_time + timedelta(minutes=20)
        else:
            bus = buses[(i + 1) % len(buses)]
            route = routes[(i + 2) % len(routes)]
            start_time = driver_free_at[driver.id]
            end_time = start_time + timedelta(hours=3, minutes=15)
            driver_free_at[driver.id] = end_time + timedelta(minutes=45)

        bus.status = "SCHEDULED"

        new_schedule = models.Schedule(
            bus_id=bus.id,
            crew_id=driver.id,
            route_id=route.id,
            duty_type=duty_type,
            start_time=start_time,
            end_time=end_time,
            status="SCHEDULED"
        )
        db.add(new_schedule)
        created_schedules.append(new_schedule)

    db.commit()

    return {
        "status": "SUCCESS",
        "message": f"Successfully generated {len(created_schedules)} non-overlapping {duty_type} schedules.",
        "schedules_created": len(created_schedules)
    }


@app.delete("/api/schedules/{schedule_id}")
def cancel_schedule(schedule_id: int, db: Session = Depends(get_db)):
    schedule = db.query(models.Schedule).filter(models.Schedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    schedule.status = "CANCELLED"
    db.commit()
    return {"message": "Schedule cancelled successfully"}


# --- CONFLICT ENDPOINTS ---

@app.get("/api/conflicts")
def get_conflicts(db: Session = Depends(get_db)):
    return db.query(models.Conflict).filter(models.Conflict.status == "OPEN").all()


@app.put("/api/conflicts/{conflict_id}/resolve")
def resolve_conflict(conflict_id: int, payload: ConflictResolve, db: Session = Depends(get_db)):
    conflict = db.query(models.Conflict).filter(models.Conflict.id == conflict_id).first()
    if not conflict:
        raise HTTPException(status_code=404, detail="Conflict record not found")
    conflict.status = payload.action
    db.commit()
    return {"message": f"Conflict status updated to {payload.action}"}


# --- SIMULATION & REPORTS ENDPOINTS ---

@app.post("/api/simulation/run")
def run_simulation(sim: SimulationRequest, db: Session = Depends(get_db)):
    total_buses = db.query(models.Bus).count()
    active_routes = db.query(models.Route).count()

    if sim.scenario_type == "BUS_SHORTAGE":
        feasibility = 75
        optimization_delta = "-15%"
        summary = f"Simulated bus shortage impact across {total_buses} registered fleet vehicles. Emergency depot redistribution required."
    elif sim.scenario_type == "CREW_SHORTAGE":
        feasibility = 70
        optimization_delta = "-20%"
        summary = "Analyzed crew shortage impact. Shift extensions and reserve driver allocation recommended."
    else:
        feasibility = 95
        optimization_delta = "+12%"
        summary = f"Evaluated frequency increase across {active_routes} active routes. Fleet capacity can support peak demand."

    return {
        "status": "SUCCESS",
        "scenario": sim.scenario_name or sim.scenario_type,
        "buses_evaluated": total_buses,
        "routes_evaluated": active_routes,
        "feasibility": feasibility,
        "optimization_delta": optimization_delta,
        "summary": summary
    }


@app.get("/api/reports")
def get_reports(db: Session = Depends(get_db)):
    total_buses = db.query(models.Bus).count()
    available_buses = db.query(models.Bus).filter(models.Bus.status == "AVAILABLE").count()
    total_crew = db.query(models.CrewMember).count()
    available_crew = db.query(models.CrewMember).filter(models.CrewMember.availability == "AVAILABLE").count()

    return {
        "fleet_utilization_pct": round(((total_buses - available_buses) / total_buses * 100), 1) if total_buses > 0 else 0.0,
        "crew_utilization_pct": round(((total_crew - available_crew) / total_crew * 100), 1) if total_crew > 0 else 0.0,
        "total_active_routes": db.query(models.Route).filter(models.Route.status == "ACTIVE").count(),
        "total_scheduled_trips": db.query(models.Schedule).count(),
        "resolved_conflicts": db.query(models.Conflict).filter(models.Conflict.status == "RESOLVED").count(),
        "open_conflicts": db.query(models.Conflict).filter(models.Conflict.status == "OPEN").count()
    }


# --- ENHANCED LIVE AI ASSISTANT ENDPOINT ---

@app.post("/api/ai-assistant")
def ai_assistant_query(payload: AIAssistantRequest, db: Session = Depends(get_db)):
    user_query = payload.prompt.lower()

    total_buses = db.query(models.Bus).count()
    available_buses = db.query(models.Bus).filter(models.Bus.status == "AVAILABLE").count()
    maintenance_buses = db.query(models.Bus).filter(models.Bus.status == "MAINTENANCE").count()
    total_crew = db.query(models.CrewMember).count()
    active_routes = db.query(models.Route).filter(models.Route.status == "ACTIVE").count()
    open_conflicts = db.query(models.Conflict).filter(models.Conflict.status == "OPEN").count()

    if "bus" in user_query or "fleet" in user_query:
        response_text = (
            f"DTC SmartTransit live database: You currently have **{total_buses}** total registered buses "
            f"({available_buses} available, {maintenance_buses} in maintenance)."
        )
    elif "crew" in user_query or "driver" in user_query:
        response_text = f"There are **{total_crew}** crew members registered in your active database."
    elif "conflict" in user_query:
        response_text = f"There are currently **{open_conflicts}** open operational conflicts requiring review."
    elif "route" in user_query:
        response_text = f"There are **{active_routes}** active operational routes configured in the network."
    else:
        response_text = (
            f"DTC SmartTransit AI system online. Live Database Status: "
            f"{total_buses} buses registered, {available_buses} available, {total_crew} crew members, and {active_routes} active routes."
        )

    return {"response": response_text}