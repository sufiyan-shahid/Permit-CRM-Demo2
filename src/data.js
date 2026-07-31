// ---------------------------------------------------------------------------
// Seed data for the Aplify permit demo.
// Everything is in-memory; timestamps are anchored to a July 2026 "today".
// ---------------------------------------------------------------------------

const T = (d, h) => `2026-07-${String(d).padStart(2, '0')}T${h}:00`

export const CONTRACTORS = [
  { id: 'c1', company: 'NovaBuild Contracting FZE', contact: 'Omar Haddad', email: 'omar.haddad@novabuild.ae', phone: '+971 50 214 8890', initials: 'NB' },
  { id: 'c2', company: 'Atlas MEP & Electromechanical', contact: 'Rania Khalil', email: 'r.khalil@atlasmep.com', phone: '+971 55 872 1043', initials: 'AM' },
  { id: 'c3', company: 'Gulf Coast Scaffolding LLC', contact: 'Sean Doyle', email: 'sdoyle@gulfcoastscaf.com', phone: '+971 56 330 7781', initials: 'GC' },
  { id: 'c4', company: 'Meridian Fit-Out & Joinery', contact: 'Priya Nair', email: 'priya.n@meridianfo.com', phone: '+971 50 499 1126', initials: 'MF' },
]

// Driver / vehicle / material templates reused across permits
const OMAR = { name: 'Omar Haddad', nationalId: '784-1985-0021344', licenseNo: 'DXB-774123', phone: '+971 50 214 8890' }
const RAFIQ = { name: 'Rafiq Ahmed', nationalId: '784-1993-0044471', licenseNo: 'DXB-881230', phone: '+971 52 118 7762' }
const CARLA = { name: 'Carla Mendes', nationalId: '786-1990-0099122', licenseNo: 'DXB-552881', phone: '+971 58 772 0091' }
const TARIQ = { name: 'Tariq Bin Sultan', nationalId: '784-1988-0066117', licenseNo: 'DXB-661204', phone: '+971 50 662 3380' }
const VENKAT = { name: 'Venkat Raman', nationalId: '785-1995-0033345', licenseNo: 'DXB-990415', phone: '+971 55 401 8823' }

const history = (permitId, items) => items.map((h) => ({ id: `${permitId}-h${h.id}`, ...h }))

// ---------------------------------------------------------------------------
// P-2026-041  INCOMING · SHORT TERM · fully APPROVED through all 6 stages
// Parent permit for the outgoing permits below.
// ---------------------------------------------------------------------------
const P041 = {
  id: 'P-2026-041',
  contractorId: 'c1',
  type: 'incoming',
  term: 'short',
  title: 'Material delivery — rebar, cement & scaffolding',
  purpose: 'Structural steel and formwork delivery for Tower B foundation works. Single gate (Gate 4) entry, escorted route to laydown yard LY-7.',
  requestedDate: '2026-07-18',
  durationDays: 4,
  validFrom: '2026-07-21',
  validTo: '2026-07-24',
  stage: 6,
  status: 'approved',
  vehicle: { plate: 'DUK 4471', make: 'Mercedes-Benz', model: 'Actros 3345', type: 'Flatbed truck', purpose: 'Material transport' },
  driver: { ...RAFIQ, company: 'NovaBuild Logistics' },
  materials: [
    { id: 'm1', name: 'Rebar — Grade 60, 16mm', quantity: 2400, unit: 'kg', weight: 2400 },
    { id: 'm2', name: 'Portland cement 50kg', quantity: 800, unit: 'bag', weight: 50 },
    { id: 'm3', name: 'Scaffolding tube 3m', quantity: 300, unit: 'pcs', weight: 12 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Material_Master_List.xlsx', kind: 'xlsx', size: '184 KB', version: 1, uploadedAt: '2026-07-18T08:02:00', actor: 'Omar Haddad' },
    { id: 'd2', name: 'Delivery_Schedule.pdf', kind: 'pdf', size: '96 KB', version: 1, uploadedAt: '2026-07-18T08:05:00', actor: 'Omar Haddad' },
    { id: 'd3', name: 'Permit_Insurance_Certificate.pdf', kind: 'pdf', size: '212 KB', version: 1, uploadedAt: '2026-07-18T08:06:00', actor: 'Omar Haddad' },
  ],
  returnedFields: [],
  history: history('P-2026-041', [
    { id: 1, at: T(18, '08:10'), stage: 1, actor: 'Omar Haddad', role: 'Contractor — NovaBuild', event: 'submitted', note: 'Application submitted with full documentation. Requested 4-day window.' },
    { id: 2, at: T(18, '10:03'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Operational readiness confirmed. Forwarded to PMC.' },
    { id: 3, at: T(18, '15:41'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved. Total weight within envelope, route confirmed. Forwarded to Fifty Investments.' },
    { id: 4, at: T(19, '09:20'), stage: 4, actor: 'J. Whitfield', role: 'Fifty Investments', event: 'forwarded', note: 'Approved for owner review.' },
    { id: 5, at: T(19, '12:55'), stage: 5, actor: 'K. De Silva', role: 'CPPA', event: 'forwarded', note: 'Records verified against contract #FC-1142. Forwarded for final check.' },
    { id: 6, at: T(20, '07:30'), stage: 6, actor: 'Facility Operations', role: 'Final Verification', event: 'approved', note: 'Permit APPROVED. Valid 21–24 Jul 2026. Gate 4, convoy slot 2.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-049  OUTGOING · SHORT TERM · APPROVED — returns 150kg rebar against P041
// ---------------------------------------------------------------------------
const P049 = {
  id: 'P-2026-049',
  contractorId: 'c1',
  type: 'outgoing',
  term: 'short',
  title: 'Return of surplus rebar to supplier',
  purpose: 'Return of surplus rebar (unused portion) to supplier yard. Single trip, Gate 1 exit.',
  parentPermitId: 'P-2026-041',
  requestedDate: '2026-07-26',
  durationDays: 1,
  validFrom: '2026-07-28',
  validTo: '2026-07-28',
  stage: 6,
  status: 'approved',
  vehicle: { plate: 'DUK 4471', make: 'Mercedes-Benz', model: 'Actros 3345', type: 'Flatbed truck', purpose: 'Return transport' },
  driver: { ...TARIQ, company: 'NovaBuild Logistics' },
  materials: [
    { id: 'r1', name: 'Rebar — Grade 60, 16mm', quantity: 150, unit: 'kg', weight: 150, parentMaterialId: 'm1' },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Return_Manifest.xlsx', kind: 'xlsx', size: '61 KB', version: 1, uploadedAt: '2026-07-26T09:15:00', actor: 'Omar Haddad' },
  ],
  returnedFields: [],
  history: history('P-2026-049', [
    { id: 1, at: T(26, '09:20'), stage: 1, actor: 'Omar Haddad', role: 'Contractor — NovaBuild', event: 'submitted', note: 'Outgoing return of 150kg rebar against approved incoming P-2026-041.' },
    { id: 2, at: T(26, '11:40'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Reconciliation verified against parent permit. Forwarded.' },
    { id: 3, at: T(26, '14:22'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved.' },
    { id: 4, at: T(27, '08:05'), stage: 4, actor: 'J. Whitfield', role: 'Fifty Investments', event: 'forwarded', note: 'Approved.' },
    { id: 5, at: T(27, '10:33'), stage: 5, actor: 'K. De Silva', role: 'CPPA', event: 'forwarded', note: 'Returned quantity logged against P-2026-041. Balance updated.' },
    { id: 6, at: T(28, '06:45'), stage: 6, actor: 'Facility Operations', role: 'Final Verification', event: 'approved', note: 'Permit APPROVED. Gate 1 exit, 28 Jul 2026, 09:00 slot.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-048  OUTGOING · RETURNED by CPPA — reconciliation error, awaiting resubmit
// Attempted to return 1000 cement bags; parent balance is only 800.
// ---------------------------------------------------------------------------
const P048 = {
  id: 'P-2026-048',
  contractorId: 'c1',
  type: 'outgoing',
  term: 'short',
  title: 'Return of unused cement to supplier',
  purpose: 'Return of unused cement bags to supplier storage. Single trip, Gate 1 exit.',
  parentPermitId: 'P-2026-041',
  requestedDate: '2026-07-29',
  durationDays: 1,
  validFrom: '2026-07-31',
  validTo: '2026-07-31',
  stage: 1,
  status: 'returned',
  vehicle: { plate: 'DUK 4471', make: 'Mercedes-Benz', model: 'Actros 3345', type: 'Flatbed truck', purpose: 'Return transport' },
  driver: { ...TARIQ, company: 'NovaBuild Logistics' },
  materials: [
    { id: 'r1', name: 'Portland cement 50kg', quantity: 1000, unit: 'bag', weight: 50, parentMaterialId: 'm2' },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Return_Manifest_v2.xlsx', kind: 'xlsx', size: '58 KB', version: 2, uploadedAt: '2026-07-29T10:02:00', actor: 'Omar Haddad' },
  ],
  returnedFields: ['materials'],
  history: history('P-2026-048', [
    { id: 1, at: T(29, '10:05'), stage: 1, actor: 'Omar Haddad', role: 'Contractor — NovaBuild', event: 'submitted', note: 'Outgoing return of 1,000 cement bags against P-2026-041.' },
    { id: 2, at: T(29, '12:18'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded.' },
    { id: 3, at: T(29, '15:40'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved.' },
    { id: 4, at: T(30, '09:11'), stage: 4, actor: 'J. Whitfield', role: 'Fifty Investments', event: 'forwarded', note: 'Approved.' },
    { id: 5, at: T(30, '13:26'), stage: 5, actor: 'K. De Silva', role: 'CPPA', event: 'returned', note: 'Returned to contractor. Reconciliation mismatch: return quantity 1,000 bags exceeds remaining balance of 800 bags on parent permit P-2026-041. Please correct quantity and resubmit.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-044  INCOMING · LONG TERM · at Stage 2 (FMCO) — was returned once, resubmitted
// ---------------------------------------------------------------------------
const P044 = {
  id: 'P-2026-044',
  contractorId: 'c2',
  type: 'incoming',
  term: 'long',
  title: 'MEP equipment & spares delivery (21-day window)',
  purpose: 'Phased delivery of HVAC units and electrical spares across the fit-out programme. Recurring Gate 3 entry, assigned laydown zone.',
  requestedDate: '2026-07-22',
  durationDays: 21,
  validFrom: '2026-08-01',
  validTo: '2026-08-21',
  stage: 2,
  status: 'in_review',
  vehicle: { plate: 'DXB 9022', make: 'Isuzu', model: 'NPR 75', type: 'Box truck', purpose: 'Equipment delivery' },
  driver: { ...CARLA, company: 'Atlas MEP Logistics' },
  materials: [
    { id: 'm1', name: 'HVAC AHU — 40 TR unit', quantity: 6, unit: 'pcs', weight: 380 },
    { id: 'm2', name: 'Electrical cable drum 4C×240', quantity: 14, unit: 'drum', weight: 220 },
    { id: 'm3', name: 'Copper busbar 800A', quantity: 40, unit: 'm', weight: 9 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Equipment_List.xlsx', kind: 'xlsx', size: '142 KB', version: 1, uploadedAt: '2026-07-22T11:20:00', actor: 'Rania Khalil' },
    { id: 'd2', name: 'Delivery_Programme.pdf', kind: 'pdf', size: '310 KB', version: 1, uploadedAt: '2026-07-22T11:22:00', actor: 'Rania Khalil' },
    { id: 'd3', name: 'Driver_Licence_Carla_Mendes.pdf', kind: 'pdf', size: '88 KB', version: 2, uploadedAt: '2026-07-30T14:10:00', actor: 'Rania Khalil' },
    { id: 'd4', name: 'Vehicle_Registration.pdf', kind: 'pdf', size: '74 KB', version: 1, uploadedAt: '2026-07-22T11:25:00', actor: 'Rania Khalil' },
  ],
  returnedFields: ['driver'],
  history: history('P-2026-044', [
    { id: 1, at: T(22, '11:30'), stage: 1, actor: 'Rania Khalil', role: 'Contractor — Atlas MEP', event: 'submitted', note: 'Long-term (21-day) delivery window requested from 1 Aug.' },
    { id: 2, at: T(22, '16:48'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'returned', note: 'Returned to contractor. Driver licence (Carla Mendes) is expired — attach renewed copy. Also re-upload vehicle registration in colour.' },
    { id: 3, at: T(30, '14:15'), stage: 1, actor: 'Rania Khalil', role: 'Contractor — Atlas MEP', event: 'resubmitted', note: 'Corrected. Renewed driver licence (v2) and colour registration attached. Resubmitted.' },
    { id: 4, at: T(31, '09:40'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'submitted', note: 'Awaiting FMCO review of resubmitted application.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-047  INCOMING · at Stage 4 (Fifty Investments)
// ---------------------------------------------------------------------------
const P047 = {
  id: 'P-2026-047',
  contractorId: 'c3',
  type: 'incoming',
  term: 'short',
  title: 'Scaffolding erection materials & access tower',
  purpose: 'Delivery of scaffold couplers, boards and two access towers for facade maintenance works on Tower A.',
  requestedDate: '2026-07-28',
  durationDays: 2,
  validFrom: '2026-08-03',
  validTo: '2026-08-04',
  stage: 4,
  status: 'in_review',
  vehicle: { plate: 'SHJ 3317', make: 'MAN', model: 'TGS 28.360', type: 'Curtainside truck', purpose: 'Material transport' },
  driver: { ...VENKAT, company: 'Gulf Coast Logistics' },
  materials: [
    { id: 'm1', name: 'Scaffold coupler (steel)', quantity: 1200, unit: 'pcs', weight: 1.2 },
    { id: 'm2', name: 'Scaffold board 3.9m', quantity: 400, unit: 'pcs', weight: 14 },
    { id: 'm3', name: 'Access tower 1.8×1.8m', quantity: 2, unit: 'pcs', weight: 160 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Scaffold_Register.xlsx', kind: 'xlsx', size: '97 KB', version: 1, uploadedAt: '2026-07-28T08:50:00', actor: 'Sean Doyle' },
    { id: 'd2', name: 'Material_Data_Sheets.pdf', kind: 'pdf', size: '245 KB', version: 1, uploadedAt: '2026-07-28T08:52:00', actor: 'Sean Doyle' },
  ],
  returnedFields: [],
  history: history('P-2026-047', [
    { id: 1, at: T(28, '09:00'), stage: 1, actor: 'Sean Doyle', role: 'Contractor — Gulf Coast', event: 'submitted', note: 'Submitted with scaffold register and MSDS.' },
    { id: 2, at: T(28, '11:32'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded.' },
    { id: 3, at: T(29, '10:15'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved — materials within structural loading limits. Forwarded to Fifty Investments.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-051  INCOMING · at Stage 6 (Final Verification)
// ---------------------------------------------------------------------------
const P051 = {
  id: 'P-2026-051',
  contractorId: 'c2',
  type: 'incoming',
  term: 'short',
  title: 'Fit-out materials & joinery panels',
  purpose: 'Delivery of joinery panels, glass and adhesive for Level 12 fit-out. Two trips via Gate 2.',
  requestedDate: '2026-07-30',
  durationDays: 1,
  validFrom: '2026-08-05',
  validTo: '2026-08-05',
  stage: 6,
  status: 'in_review',
  vehicle: { plate: 'DXB 4108', make: 'Hino', model: '500 Series', type: 'Box truck', purpose: 'Material transport' },
  driver: { ...CARLA, company: 'Atlas MEP Logistics' },
  materials: [
    { id: 'm1', name: 'Joinery panel 18mm', quantity: 120, unit: 'pcs', weight: 32 },
    { id: 'm2', name: 'Toughened glass 12mm', quantity: 60, unit: 'pcs', weight: 28 },
    { id: 'm3', name: 'Adhesive drum 25kg', quantity: 30, unit: 'drum', weight: 25 },
  ],
  passengers: [
    { id: 'p1', name: 'Rania Khalil', idType: 'National ID', idNo: '784-1989-0033812' },
    { id: 'p2', name: 'Sunil Krishnan', idType: 'Passport', idNo: 'Z3842291' },
  ],
  documents: [
    { id: 'd1', name: 'Fitout_Material_List.xlsx', kind: 'xlsx', size: '88 KB', version: 1, uploadedAt: '2026-07-30T10:05:00', actor: 'Rania Khalil' },
    { id: 'd2', name: 'Passenger_Manifest.pdf', kind: 'pdf', size: '54 KB', version: 1, uploadedAt: '2026-07-30T10:08:00', actor: 'Rania Khalil' },
  ],
  returnedFields: [],
  history: history('P-2026-051', [
    { id: 1, at: T(30, '10:10'), stage: 1, actor: 'Rania Khalil', role: 'Contractor — Atlas MEP', event: 'submitted', note: 'Submitted with material list and passenger manifest.' },
    { id: 2, at: T(30, '13:02'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded.' },
    { id: 3, at: T(30, '16:48'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved. Forwarded to Fifty Investments.' },
    { id: 4, at: T(31, '08:24'), stage: 4, actor: 'J. Whitfield', role: 'Fifty Investments', event: 'forwarded', note: 'Approved. Two trips noted.' },
    { id: 5, at: T(31, '10:47'), stage: 5, actor: 'K. De Silva', role: 'CPPA', event: 'forwarded', note: 'Records verified. Forwarded for final check.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-045  INCOMING · REJECTED at Stage 3 (PMC)
// ---------------------------------------------------------------------------
const P045 = {
  id: 'P-2026-045',
  contractorId: 'c3',
  type: 'incoming',
  term: 'short',
  title: 'Temporary generator set & fuel',
  purpose: 'Delivery of a 500kVA generator set and fuel tank for temporary power during facade works.',
  requestedDate: '2026-07-19',
  durationDays: 3,
  validFrom: '2026-07-22',
  validTo: '2026-07-24',
  stage: 3,
  status: 'rejected',
  vehicle: { plate: 'SHJ 8812', make: 'Volvo', model: 'FMX 440', type: 'Flatbed truck', purpose: 'Heavy equipment' },
  driver: { ...VENKAT, company: 'Gulf Coast Logistics' },
  materials: [
    { id: 'm1', name: 'Generator set 500kVA', quantity: 1, unit: 'pcs', weight: 5200 },
    { id: 'm2', name: 'Diesel tank 1,000L', quantity: 1, unit: 'pcs', weight: 380 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Equipment_Spec.pdf', kind: 'pdf', size: '190 KB', version: 1, uploadedAt: '2026-07-19T09:30:00', actor: 'Sean Doyle' },
  ],
  returnedFields: [],
  history: history('P-2026-045', [
    { id: 1, at: T(19, '09:35'), stage: 1, actor: 'Sean Doyle', role: 'Contractor — Gulf Coast', event: 'submitted', note: 'Submitted for temporary generator supply.' },
    { id: 2, at: T(19, '12:20'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded.' },
    { id: 3, at: T(20, '09:05'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'rejected', note: 'REJECTED. Contractor Gulf Coast Scaffolding is not on the approved equipment suppliers list. Fuel storage inside the facility is prohibited without an approved HSE dossier.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-050  INCOMING · DRAFT — never submitted (contractor c4)
// ---------------------------------------------------------------------------
const P050 = {
  id: 'P-2026-050',
  contractorId: 'c4',
  type: 'incoming',
  term: 'long',
  title: 'Joinery & material delivery programme',
  purpose: 'Recurring fit-out material deliveries over a 14-day fit-out programme.',
  requestedDate: '',
  durationDays: 14,
  validFrom: '',
  validTo: '',
  stage: 1,
  status: 'draft',
  vehicle: { plate: '', make: '', model: '', type: '', purpose: '' },
  driver: { name: '', nationalId: '', licenseNo: '', phone: '', company: '' },
  materials: [
    { id: 'm1', name: 'MDF panel 18mm', quantity: 200, unit: 'pcs', weight: 26 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Material_List_draft.xlsx', kind: 'xlsx', size: '64 KB', version: 1, uploadedAt: '2026-07-30T16:20:00', actor: 'Priya Nair' },
  ],
  returnedFields: [],
  history: history('P-2026-050', [
    { id: 1, at: T(30, '16:25'), stage: 1, actor: 'Priya Nair', role: 'Contractor — Meridian Fit-Out', event: 'draft_saved', note: 'Draft saved. Incomplete — requested date and vehicle/driver details missing.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-052  INCOMING · at Stage 3 (PMC) — keeps the PMC queue non-empty
// ---------------------------------------------------------------------------
const P052 = {
  id: 'P-2026-052',
  contractorId: 'c4',
  type: 'incoming',
  term: 'short',
  title: 'Fit-out tools & finishing materials',
  purpose: 'Delivery of finishing tools, adhesives and edge trims for Level 8 fit-out punch list.',
  requestedDate: '2026-07-31',
  durationDays: 1,
  validFrom: '2026-08-03',
  validTo: '2026-08-03',
  stage: 3,
  status: 'in_review',
  vehicle: { plate: 'AJY 2240', make: 'Ford', model: 'Transit 350', type: 'Box truck', purpose: 'Material transport' },
  driver: { name: 'Ishaan Verma', nationalId: '784-1992-0012310', licenseNo: 'DXB-330912', phone: '+971 55 722 4410', company: 'Meridian Logistics' },
  materials: [
    { id: 'm1', name: 'Edge trim PVC 20m', quantity: 60, unit: 'roll', weight: 6 },
    { id: 'm2', name: 'Adhesive cartridge', quantity: 240, unit: 'pcs', weight: 0.4 },
    { id: 'm3', name: 'Sanding block set', quantity: 40, unit: 'set', weight: 1.8 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Tools_List.xlsx', kind: 'xlsx', size: '52 KB', version: 1, uploadedAt: '2026-07-31T08:30:00', actor: 'Priya Nair' },
  ],
  returnedFields: [],
  history: history('P-2026-052', [
    { id: 1, at: T(31, '08:35'), stage: 1, actor: 'Priya Nair', role: 'Contractor — Meridian Fit-Out', event: 'submitted', note: 'Submitted with tools list.' },
    { id: 2, at: T(31, '11:12'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded to PMC.' },
  ]),
}

// ---------------------------------------------------------------------------
// P-2026-053  INCOMING · LONG TERM · at Stage 5 (CPPA) — keeps CPPA queue full
// ---------------------------------------------------------------------------
const P053 = {
  id: 'P-2026-053',
  contractorId: 'c3',
  type: 'incoming',
  term: 'long',
  title: 'Scaffold restock — long-term supply window',
  purpose: 'Recurring scaffold component restock over a 14-day window to support facade works.',
  requestedDate: '2026-07-24',
  durationDays: 14,
  validFrom: '2026-08-01',
  validTo: '2026-08-14',
  stage: 5,
  status: 'in_review',
  vehicle: { plate: 'SHJ 1188', make: 'MAN', model: 'TGS 28.360', type: 'Curtainside truck', purpose: 'Material transport' },
  driver: { ...VENKAT, company: 'Gulf Coast Logistics' },
  materials: [
    { id: 'm1', name: 'Scaffold board 3.9m', quantity: 600, unit: 'pcs', weight: 14 },
    { id: 'm2', name: 'Guardrail clamp', quantity: 900, unit: 'pcs', weight: 1.1 },
  ],
  passengers: [],
  documents: [
    { id: 'd1', name: 'Restock_Schedule.xlsx', kind: 'xlsx', size: '73 KB', version: 1, uploadedAt: '2026-07-24T09:40:00', actor: 'Sean Doyle' },
    { id: 'd2', name: 'Scaffold_Register.pdf', kind: 'pdf', size: '128 KB', version: 1, uploadedAt: '2026-07-24T09:42:00', actor: 'Sean Doyle' },
  ],
  returnedFields: [],
  history: history('P-2026-053', [
    { id: 1, at: T(24, '09:45'), stage: 1, actor: 'Sean Doyle', role: 'Contractor — Gulf Coast', event: 'submitted', note: 'Long-term restock window submitted.' },
    { id: 2, at: T(24, '13:20'), stage: 2, actor: 'M. Farouk', role: 'FMCO Reviewer', event: 'forwarded', note: 'Completeness OK. Forwarded.' },
    { id: 3, at: T(25, '10:05'), stage: 3, actor: 'Dr. S. Al Mansoori', role: 'PMC Reviewer', event: 'forwarded', note: 'Approved. Forwarded to Fifty Investments.' },
    { id: 4, at: T(25, '14:30'), stage: 4, actor: 'J. Whitfield', role: 'Fifty Investments', event: 'forwarded', note: 'Approved for owner review. Forwarded to CPPA.' },
  ]),
}

export const SEED_PERMITS = [P041, P049, P048, P044, P047, P051, P052, P053, P045, P050]

export const contractorById = (id) => CONTRACTORS.find((c) => c.id === id)
