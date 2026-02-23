import uuid
from datetime import date, datetime

from sqlalchemy import (
    Column, String, Text, Boolean, Date, DateTime, SmallInteger,
    BigInteger, Integer, Numeric, ForeignKey, Index,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    pass


class Household(Base):
    __tablename__ = "households"
    __table_args__ = (
        Index("idx_households_users", "user_a_id", "user_b_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False, default="Our Home")
    invite_code = Column(String(20), unique=True)
    user_a_id = Column(UUID(as_uuid=True), nullable=False)
    user_b_id = Column(UUID(as_uuid=True), nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    properties = relationship("Property", back_populates="household", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="household", cascade="all, delete-orphan")
    renovations = relationship("Renovation", back_populates="household", cascade="all, delete-orphan")
    appliances = relationship("Appliance", back_populates="household", cascade="all, delete-orphan")
    contractors = relationship("Contractor", back_populates="household", cascade="all, delete-orphan")
    maintenance_tasks = relationship("MaintenanceTask", back_populates="household", cascade="all, delete-orphan")


class Property(Base):
    __tablename__ = "properties"
    __table_args__ = (
        Index("idx_properties_household", "household_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(300), nullable=False)
    address = Column(String(500), nullable=True)
    city = Column(String(200), nullable=True)
    state = Column(String(100), nullable=True)
    zip_code = Column(String(20), nullable=True)
    property_type = Column(String(50), nullable=True)
    purchase_date = Column(Date, nullable=True)
    purchase_price = Column(Numeric(12, 2), nullable=True)
    sq_feet = Column(Integer, nullable=True)
    year_built = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="properties")


class Document(Base):
    __tablename__ = "documents"
    __table_args__ = (
        Index("idx_documents_household", "household_id"),
        Index("idx_documents_property", "property_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    property_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.properties.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(500), nullable=False)
    category = Column(String(50), nullable=False)
    file_path = Column(Text, nullable=False)
    filename = Column(String(500), nullable=False)
    mime_type = Column(String(100), nullable=False)
    size_bytes = Column(BigInteger, nullable=False)
    notes = Column(Text, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="documents")


class Contractor(Base):
    __tablename__ = "contractors"
    __table_args__ = (
        Index("idx_contractors_household", "household_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(300), nullable=False)
    company = Column(String(300), nullable=True)
    trade = Column(String(100), nullable=True)
    phone = Column(String(30), nullable=True)
    email = Column(String(300), nullable=True)
    website = Column(Text, nullable=True)
    rating = Column(SmallInteger, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="contractors")


class Renovation(Base):
    __tablename__ = "renovations"
    __table_args__ = (
        Index("idx_renovations_household", "household_id"),
        Index("idx_renovations_property", "property_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    property_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.properties.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="planned")
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    budget = Column(Numeric(10, 2), nullable=True)
    actual_cost = Column(Numeric(10, 2), nullable=True)
    contractor_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.contractors.id", ondelete="SET NULL"), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="renovations")
    photos = relationship("RenovationPhoto", back_populates="renovation", cascade="all, delete-orphan")


class RenovationPhoto(Base):
    __tablename__ = "renovation_photos"
    __table_args__ = (
        Index("idx_renovation_photos_renovation", "renovation_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    renovation_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.renovations.id", ondelete="CASCADE"), nullable=False)
    file_path = Column(Text, nullable=False)
    filename = Column(String(500), nullable=False)
    mime_type = Column(String(100), nullable=False)
    size_bytes = Column(BigInteger, nullable=False)
    caption = Column(String(500), nullable=True)
    sort_order = Column(SmallInteger, nullable=False, default=0)
    uploaded_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    renovation = relationship("Renovation", back_populates="photos")


class Appliance(Base):
    __tablename__ = "appliances"
    __table_args__ = (
        Index("idx_appliances_household", "household_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    property_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.properties.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(300), nullable=False)
    brand = Column(String(200), nullable=True)
    model_number = Column(String(200), nullable=True)
    serial_number = Column(String(200), nullable=True)
    purchase_date = Column(Date, nullable=True)
    warranty_expiry = Column(Date, nullable=True)
    location_in_home = Column(String(200), nullable=True)
    manual_url = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="appliances")


class MaintenanceTask(Base):
    __tablename__ = "maintenance_tasks"
    __table_args__ = (
        Index("idx_maintenance_household", "household_id"),
        {"schema": "deedbox"},
    )

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    household_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.households.id", ondelete="CASCADE"), nullable=False)
    property_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.properties.id", ondelete="SET NULL"), nullable=True)
    appliance_id = Column(UUID(as_uuid=True), ForeignKey("deedbox.appliances.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    frequency_days = Column(Integer, nullable=True)
    last_completed = Column(Date, nullable=True)
    next_due = Column(Date, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    household = relationship("Household", back_populates="maintenance_tasks")
