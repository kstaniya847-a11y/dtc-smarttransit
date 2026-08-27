from app.database import SessionLocal, engine, Base
from app import models

def reset_and_seed():
    db = SessionLocal()

    # Drop and recreate all tables to purge old cached states
    print("Purging old database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    print("Seeding fresh DTC SmartTransit data...")

    # 1. Seed Buses (All set to AVAILABLE)
    buses = [
        models.Bus(fleet_number="DL-1PD-1001", registration_number="DL01PD1001", bus_type="AC Electric", capacity=40, depot="Kashmere Gate Depot", status="AVAILABLE", maintenance="GOOD"),
        models.Bus(fleet_number="DL-1PD-1002", registration_number="DL01PD1002", bus_type="Non-AC CNG", capacity=50, depot="Sukhdev Vihar Depot", status="AVAILABLE", maintenance="GOOD"),
        models.Bus(fleet_number="DL-1PD-1003", registration_number="DL01PD1003", bus_type="AC Electric", capacity=40, depot="Dwarka Sector 8 Depot", status="AVAILABLE", maintenance="GOOD"),
        models.Bus(fleet_number="DL-1PD-1004", registration_number="DL01PD1004", bus_type="AC CNG", capacity=45, depot="Kashmere Gate Depot", status="AVAILABLE", maintenance="GOOD"),
    ]
    db.add_all(buses)

    # 2. Seed Crew Members (All 4 explicitly set to AVAILABLE)
    crew = [
        models.CrewMember(employee_id="EMP-501", name="Rajesh Kumar", role="DRIVER", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=0.0, rest_status="ADEQUATE"),
        models.CrewMember(employee_id="EMP-502", name="Suresh Sharma", role="CONDUCTOR", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=0.0, rest_status="ADEQUATE"),
        models.CrewMember(employee_id="EMP-503", name="Amit Verma", role="DRIVER", depot="Sukhdev Vihar Depot", availability="AVAILABLE", shift="EVENING", working_hours=0.0, rest_status="ADEQUATE"),
        models.CrewMember(employee_id="EMP-504", name="Praveen Singh", role="DRIVER", depot="Dwarka Sector 8 Depot", availability="AVAILABLE", shift="NIGHT", working_hours=0.0, rest_status="ADEQUATE"),
    ]
    db.add_all(crew)

    # 3. Seed Routes
    routes = [
        models.Route(id="R-534", name="534 (Mehrauli to Anand Vihar ISBT)", origin="Mehrauli", destination="Anand Vihar ISBT", distance_km=28.5, estimated_time_min=75, depot="Kashmere Gate Depot", status="ACTIVE"),
        models.Route(id="R-429", name="429 (Old Delhi Railway Station to Badarpur)", origin="Old Delhi Railway Station", destination="Badarpur Border", distance_km=22.0, estimated_time_min=60, depot="Sukhdev Vihar Depot", status="ACTIVE"),
        models.Route(id="R-764", name="764 (Nehru Place to Najafgarh)", origin="Nehru Place Terminal", destination="Najafgarh Terminal", distance_km=34.0, estimated_time_min=90, depot="Dwarka Sector 8 Depot", status="ACTIVE"),
    ]
    db.add_all(routes)

    # 4. Seed Conflict
    conflict = models.Conflict(
        conflict_type="REST_VIOLATION",
        severity="HIGH",
        description="Driver Praveen Singh (EMP-504) nearing maximum driving hours limit.",
        status="OPEN"
    )
    db.add(conflict)

    db.commit()
    print("Database purged and successfully re-seeded with available crew!")
    db.close()

if __name__ == "__main__":
    reset_and_seed()