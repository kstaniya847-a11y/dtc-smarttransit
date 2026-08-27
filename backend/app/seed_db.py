import sys
from pathlib import Path

# Ensure backend folder is in Python path
sys.path.append(str(Path(__file__).resolve().parent.parent))

from app.database import SessionLocal
from app.models import Bus, CrewMember, Route, Stop, RouteStop, Schedule, Conflict
from datetime import datetime, timedelta

def seed_database():
    db = SessionLocal()
    try:
        print("Checking existing database records...")
        if db.query(Bus).first():
            print("Database already contains data. Skipping seeding.")
            return

        print("Seeding initial DTC operational data...")

        # 1. Seed Sample Buses
        sample_buses = [
            Bus(fleet_number="DL-01-1001", registration_number="DL1PC1234", bus_type="AC Low Floor", capacity=50, depot="Kashmere Gate Depot", status="AVAILABLE", maintenance="GOOD"),
            Bus(fleet_number="DL-01-1002", registration_number="DL1PC5678", bus_type="Electric", capacity=45, depot="Kashmere Gate Depot", status="SCHEDULED", maintenance="GOOD"),
            Bus(fleet_number="DL-02-2001", registration_number="DL1PB9012", bus_type="Non-AC Standard", capacity=60, depot="Sukhdev Vihar Depot", status="AVAILABLE", maintenance="GOOD"),
            Bus(fleet_number="DL-02-2002", registration_number="DL1PB3456", bus_type="Electric", capacity=45, depot="Sukhdev Vihar Depot", status="MAINTENANCE", maintenance="NEEDS_SERVICE"),
            Bus(fleet_number="DL-03-3001", registration_number="DL1PA7890", bus_type="AC Low Floor", capacity=50, depot="Dwarka Sector 8 Depot", status="AVAILABLE", maintenance="GOOD"),
        ]
        db.add_all(sample_buses)

        # 2. Seed Sample Crew Members
        sample_crew = [
            CrewMember(employee_id="EMP-101", name="Rajesh Kumar", role="DRIVER", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=6.5, rest_status="ADEQUATE"),
            CrewMember(employee_id="EMP-102", name="Suresh Verma", role="CONDUCTOR", depot="Kashmere Gate Depot", availability="AVAILABLE", shift="MORNING", working_hours=6.5, rest_status="ADEQUATE"),
            CrewMember(employee_id="EMP-201", name="Amit Sharma", role="DRIVER", depot="Sukhdev Vihar Depot", availability="ON_DUTY", shift="EVENING", working_hours=8.0, rest_status="ADEQUATE"),
            CrewMember(employee_id="EMP-202", name="Priya Singh", role="CONDUCTOR", depot="Sukhdev Vihar Depot", availability="ON_DUTY", shift="EVENING", working_hours=8.0, rest_status="ADEQUATE"),
            CrewMember(employee_id="EMP-301", name="Vram Pal", role="DRIVER", depot="Dwarka Sector 8 Depot", availability="REST", shift="NIGHT", working_hours=10.0, rest_status="REQUIRED"),
        ]
        db.add_all(sample_crew)

        # 3. Seed Sample Delhi Bus Stops
        sample_stops = [
            Stop(name="Kashmere Gate ISBT", latitude=28.6665, longitude=77.2332),
            Stop(name="Connaught Place", latitude=28.6315, longitude=77.2167),
            Stop(name="India Gate", latitude=28.6129, longitude=77.2295),
            Stop(name="Saket Crossing", latitude=28.5244, longitude=77.2188),
            Stop(name="AIIMS Metro Station", latitude=28.5660, longitude=77.2081),
            Stop(name="Anand Vihar ISBT", latitude=28.6469, longitude=77.3162),
        ]
        db.add_all(sample_stops)
        db.flush()  # Ensures IDs are populated for stops

        # 4. Seed Sample Routes
        sample_routes = [
            Route(id="R42", name="Kashmere Gate to Saket", origin="Kashmere Gate", destination="Saket", distance_km=22.5, estimated_time_min=65, depot="Kashmere Gate Depot", status="ACTIVE"),
            Route(id="R18", name="Connaught Place to Anand Vihar", origin="Connaught Place", destination="Anand Vihar", distance_km=14.2, estimated_time_min=45, depot="Sukhdev Vihar Depot", status="ACTIVE"),
            Route(id="R71", name="AIIMS to Dwarka", origin="AIIMS", destination="Dwarka Sector 8", distance_km=28.0, estimated_time_min=75, depot="Dwarka Sector 8 Depot", status="ACTIVE"),
        ]
        db.add_all(sample_routes)

        # 5. Connect Stops to Routes
        route_stops = [
            RouteStop(route_id="R42", stop_id=sample_stops[0].id, stop_sequence=1), # Kashmere Gate
            RouteStop(route_id="R42", stop_id=sample_stops[1].id, stop_sequence=2), # Connaught Place
            RouteStop(route_id="R42", stop_id=sample_stops[2].id, stop_sequence=3), # India Gate
            RouteStop(route_id="R42", stop_id=sample_stops[3].id, stop_sequence=4), # Saket
        ]
        db.add_all(route_stops)

        db.commit()
        print("Database seeded successfully with initial operational data!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()