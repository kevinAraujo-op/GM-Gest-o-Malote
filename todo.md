# Malote Interno - TODO List

## Phase 1: Foundation & Authentication
- [x] Database schema design (users, units, shipments, audit logs, SLA rules)
- [ ] User authentication and RBAC implementation (Solicitante, Motorista, Destinatário, Admin) - OAuth scaffolded, need role-specific pages
- [ ] Role-based access control middleware - inline checks exist, need dedicated middleware
- [ ] User management procedures (create, update, list, delete) - need CRUD procedures
- [ ] Unit/Branch management (CRUD operations) - list exists, need full CRUD
- [x] Design system and global styling (elegant, sophisticated theme)

## Phase 2: Core Shipment Management
- [ ] Shipment creation form (solicitante profile)
- [ ] Automatic shipment number generation
- [ ] QR Code generation for each shipment
- [ ] Shipment status tracking system
- [ ] Shipment detail view and history
- [ ] SLA calculation and monitoring
- [ ] Shipment list and filtering (by status, date, unit, etc.)

## Phase 3: Driver/Operator Panel
- [ ] Driver dashboard with pending pickups and deliveries
- [ ] QR Code scanning functionality
- [ ] Pickup confirmation (location, timestamp, photos)
- [ ] Delivery confirmation (location, timestamp, photos)
- [ ] Route optimization and display
- [ ] Driver location tracking
- [ ] Incident/issue reporting

## Phase 4: Recipient & Delivery Module
- [ ] Digital signature capture (canvas-based)
- [ ] Recipient confirmation interface
- [ ] Delivery photo upload
- [ ] Delivery notes/observations
- [ ] Delivery completion workflow
- [ ] Recipient notification system

## Phase 5: Audit & Compliance
- [ ] Audit log creation for all actions
- [ ] Audit log viewer/search interface
- [ ] Event history per shipment
- [ ] User activity tracking
- [ ] Compliance reporting

## Phase 6: Admin Panel
- [ ] User management interface (create, edit, delete, role assignment)
- [ ] Unit/Branch management interface
- [ ] SLA rule configuration
- [ ] Route planning and optimization
- [ ] System settings and configurations
- [ ] Bulk operations

## Phase 7: Dashboard & Analytics
- [ ] Operational dashboard (shipments created, pickups, deliveries, in-transit)
- [ ] SLA compliance metrics
- [ ] Performance indicators (average pickup time, delivery time, etc.)
- [ ] Unit-based analytics (volume by unit, ranking)
- [ ] Driver performance metrics
- [ ] Financial indicators (paper savings, cost per operation)
- [ ] Charts and visualizations (Recharts integration)
- [ ] Filters and date range selection

## Phase 8: Advanced Features
- [ ] Advanced search with multiple filters
- [ ] Notification system (email, in-app)
- [ ] Temporary storage management (if needed)
- [ ] Incident/occurrence tracking
- [ ] Return/devolution management
- [ ] Batch operations

## Phase 9: Testing & Optimization
- [ ] Unit tests for critical procedures
- [ ] Integration tests for workflows
- [ ] UI/UX testing
- [ ] Performance optimization
- [ ] Security audit
- [ ] Accessibility compliance

## Phase 10: Deployment & Documentation
- [ ] API documentation
- [ ] User guide/manual
- [ ] Admin guide
- [ ] Deployment checklist
- [ ] Final testing and QA
- [ ] Go-live preparation
