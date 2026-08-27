from app.database import SessionLocal, engine, Base
from app import models
from datetime import datetime, timedelta

# Create tables if not exist
Base.metadata.create_all(bind=engine)

def seed_database():
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(models.Bus).first():
        print("Database already contains data. Skipping seed.")
        db.close()
        return

    print("Seeding initial DTC SmartTransit data...")

    # 1. Seed Buses
    buses = [
        models.Bus(fleet_number="DL-1PD-1001", registration_number="DL01PD1001", bus_type="AC Electric", capacity=40, depot="Kashmere Gate Depot", status="AVAILABLE", maintenance="GOOD"),
        models.Bus(fleet_number="DL-1PD-1002", registration_number="DL01PD1002", bus_type="Non-AC CNG", capacity=50, depot="Sukhdev Vihar Depot", status="SCHEDULED", maintenance="GOOD"),
        models.Bus(fleet_number="DL-1PD-1003", registration_number="DL01PD1003", bus_type="AC Electric", capacity=40, depot="Dwarka Sector 8 Depot", status="MAINTENANCE", maintenance="NEEDS_SERVICE"),
        models.Bus(fleet_number="DL-1PD-1004", registration_number="DL01PD1004", bus_type="AC CNG", capacity=45, depot="Kashmere Gate Depot", status="AVAILABLE", maintenance="GOOD"),
    ]
    db.add_all(buses)

    # 2. Seed Crew Members
    crew = [
        models.CrewMember(employee_id="EMP-501", name="Rajesh Kumar", role="DRIVER", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=6.5, rest_status="ADEQUATE"),
        models.CrewMember(employee_id="EMP-502", name="Suresh Sharma", role="CONDUCTOR", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=6.5, rest_status="ADEQUATE"),
        models.CrewMember(employee_id="EMP-503", name="Amit Verma", role="DRIVER", depot="Sukhdev Vihar Depot", availability="ON_DUTY", shift="EVENING", working_hours=8.0, rest_status="ADEQUATE", current_assignment="Bus DL-1PD-1002 / Route 534"),
        models.CrewMember(employee_id="EMP-504", name="Praveen Singh", role="DRIVER", depot="Dwarka Sector 8 Depot", availability="REST", shift="NIGHT", working_hours=9.5, rest_status="REQUIRED"),
    ]
    db.add_all(crew)

    # 3. Seed Routes
    routes = [
        models.Route(id="R-534", name="534 (Mehrauli to Anand Vihar ISBT)", origin="Mehrauli", destination="Anand Vihar ISBT", distance_km=28.5, estimated_time_min=75, depot="Kashmere Gate Depot", status="ACTIVE"),
        models.Route(id="R-429", name="429 (Old Delhi Railway Station to Badarpur)", origin="Old Delhi Railway Station", destination="Badarpur Border", distance_km=22.0, estimated_time_min=60, depot="Sukhdev Vihar Depot", status="ACTIVE"),
        models.Route(id="R-764", name="764 (Nehru Place to Najafgarh)", origin="Nehru Place Terminal", destination="Najafgarh Terminal", distance_km=34.0, estimated_time_min=90, depot="Dwarka Sector 8 Depot", status="ACTIVE"),
    ]
    db.add_all(routes)

    db.commit()

    # 4. Seed Initial Schedule
    bus_obj = db.query(models.Bus).filter(models.Bus.fleet_number == "DL-1PD-1002").first()
    crew_obj = db.query(models.CrewMember).filter(models.CrewMember.employee_id == "EMP-503").first()
    route_obj = db.query(models.Route).filter(models.Route.id == "R-534").first()

    if bus_obj and crew_obj and route_obj:
        now = datetime.now()
        schedule = models.Schedule(
            bus_id=bus_obj.id,
            crew_id=crew_obj.id,
            route_id=route_obj.id,
            duty_type="LINKED",
            start_time=now,
            end_time=now + timedelta(hours=2),
            status="SCHEDULED"
        )
        db.add(schedule)

    # 5. Seed Open Conflict
    conflict = models.Conflict(
        conflict_type="REST_VIOLATION",
        severity="HIGH",
        description="Driver Praveen Singh (EMP-504) exceeded 9.0 consecutive operating hours without required rest break.",
        status="OPEN"
    )
    db.add(conflict)

    db.commit()
    print("Database seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed_database()