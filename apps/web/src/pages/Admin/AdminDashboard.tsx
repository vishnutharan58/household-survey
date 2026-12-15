// @ts-nocheck
import { useState, useEffect, useRef } from 'react';
import { useAuthStore, useDraftStore, useEditRequestStore, useLeaveRequestStore, fetchAdminSurveys, fetchAllSurveysForExport, fetchDashboardStats, fetchSurveyDetail, getSupabase, fetchLeaveRequestsFromSupabase, updateLeaveRequestStatusInSupabase, generateCareExcel, formatDateDDMMYYYY } from '@pro-vision-care/shared';
import type { DraftSurvey } from '@pro-vision-care/shared';
import { useNavigate } from 'react-router-dom';
import {
  LogOut, Download, Users, Home, AlertTriangle, TrendingUp,
  LayoutDashboard, ClipboardList, Search, Eye, EyeOff, X, MapPin,
  CalendarDays, Calendar, User2, FileCheck2, ChevronDown, ChevronUp,
  Pencil, CheckCheck, XCircle, Clock, Bell, ChevronLeft, ChevronRight,
  PlusCircle, Trash2, UploadCloud, Edit, Award, Compass, FileText, Activity, Plus
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';
import * as XLSX from 'xlsx';

// ─── CARE Staff, Events, Collectives, Documents, and Schemes datasets ─────────────────
const INITIAL_STAFF_DETAILS = [
  {
    sno: 1,
    name: "REGIN MARY",
    bloodGroup: "B+",
    qualification: "M.S.W, B.Ed, M.A",
    phone: "9443728367",
    designation: "Executive Director",
    experience: "—",
    email: "reginmary08@gmail.com",
    joiningDate: "2020-01-01",
    workExperience: "—"
  },
  {
    sno: 2,
    name: "BENIT SHINY E",
    bloodGroup: "A1+",
    qualification: "M.A, B.Ed, M.S.W",
    phone: "7598088250",
    designation: "Project Manager",
    experience: "5 years",
    email: "shinybenit77@gmail.com",
    joiningDate: "2021-06-01",
    workExperience: "5 years"
  },
  {
    sno: 3,
    name: "BENISHA",
    bloodGroup: "0+",
    qualification: "M.Com, MBA",
    phone: "6385774471",
    designation: "Finance Manager",
    experience: "—",
    email: "benisharaj7@gmail.com",
    joiningDate: "2022-03-15",
    workExperience: "—"
  },
  {
    sno: 4,
    name: "ANISHA P",
    bloodGroup: "A1+",
    qualification: "B.E",
    phone: "8778634689",
    designation: "MIS",
    experience: "—",
    email: "anishasha0493@gmail.com",
    joiningDate: "2023-01-10",
    workExperience: "—"
  },
  {
    sno: 5,
    name: "SUGANYA D",
    bloodGroup: "B+",
    qualification: "B.Com",
    phone: "9080534735",
    designation: "Community Organizer",
    experience: "—",
    email: "vv6569568@gmail.com",
    joiningDate: "2023-05-20",
    workExperience: "—"
  },
  {
    sno: 6,
    name: "FREEDA A",
    bloodGroup: "B+",
    qualification: "GNM",
    phone: "9486320020",
    designation: "Community Organizer",
    experience: "—",
    email: "freedastarjanfreedastarjan6@gmail.com",
    joiningDate: "2023-08-01",
    workExperience: "—"
  },
  {
    sno: 7,
    name: "BERDINA",
    bloodGroup: "0+",
    qualification: "B.A, B.Ed",
    phone: "9659492732",
    designation: "Community Organizer",
    experience: "—",
    email: "aguvino@gmail.com",
    joiningDate: "2024-02-15",
    workExperience: "—"
  },
  {
    sno: 8,
    name: "SAHAYA FERNISHA P",
    bloodGroup: "A+",
    qualification: "B.C.A",
    phone: "9043118227",
    designation: "Community Organizer",
    experience: "—",
    email: "Nofiabiferni@gmail.com",
    joiningDate: "2024-04-01",
    workExperience: "—"
  },
  {
    sno: 9,
    name: "RAKSHA",
    bloodGroup: "B+",
    qualification: "Dt.Ed, B.A",
    phone: "8825770973",
    designation: "Community Organizer",
    experience: "—",
    email: "ifanaadvika@gmail.com",
    joiningDate: "2024-05-10",
    workExperience: "—"
  }
];

const EVENT_DETAILS = [
  {
    id: "event-1.1",
    sno: "1.1",
    activity: "Baseline Study and Line Listing",
    plannedPrograms: 1,
    plannedParticipants: 6000,
    achievedPrograms: 1,
    achievedParticipants: 6528,
    event_date: "2026-01-15",
    place: "Nagercoil",
    start_time: "09:30",
    end_time: "17:30",
    resource_person: "Dr. Regin Mary"
  },
  {
    id: "event-1.2",
    sno: "1.2",
    activity: "Formation of Community Collectives",
    plannedPrograms: 30,
    plannedParticipants: null,
    achievedPrograms: 8,
    achievedParticipants: null,
    event_date: "2026-02-10",
    place: "Muttom",
    start_time: "10:00",
    end_time: "16:00",
    resource_person: "E. Benit Shiny"
  },
  {
    id: "event-1.3",
    sno: "1.3",
    activity: "Monthly Meeting of Community Collectives",
    plannedPrograms: 900,
    plannedParticipants: null,
    achievedPrograms: 13,
    achievedParticipants: null,
    event_date: "2026-03-05",
    place: "Colachel",
    start_time: "11:00",
    end_time: "15:00",
    resource_person: "D. Suganya"
  },
  {
    id: "event-2.1",
    sno: "2.1",
    activity: "Training to Social Entitlement Animators",
    plannedPrograms: 12,
    plannedParticipants: 360,
    achievedPrograms: 0,
    achievedParticipants: 0,
    event_date: "2026-04-18",
    place: "Kanyakumari",
    start_time: "09:00",
    end_time: "17:00",
    resource_person: "A. Freeda"
  },
  {
    id: "event-2.2",
    sno: "2.2",
    activity: "Experience Sharing & Peer Learning Meeting",
    plannedPrograms: 3,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-05-12",
    place: "Nagercoil",
    start_time: "10:00",
    end_time: "16:00",
    resource_person: "Berdina"
  },
  {
    id: "event-3.1",
    sno: "3.1",
    activity: "Convergence with Existing Structures & Stakeholders",
    plannedPrograms: 18,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-06-01",
    place: "Agastheeswaram",
    start_time: "10:30",
    end_time: "16:30",
    resource_person: "P. Sahaya Fernisha"
  },
  {
    id: "event-3.2",
    sno: "3.2",
    activity: "Interface Meetings with Administrative Heads & Elected Representatives",
    plannedPrograms: 6,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-06-15",
    place: "Nagercoil Collectorate",
    start_time: "11:00",
    end_time: "14:00",
    resource_person: "Dr. Regin Mary"
  },
  {
    id: "event-4.1",
    sno: "4.1",
    activity: "Hand Bills and Wall Painting",
    plannedPrograms: 3,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-07-02",
    place: "Coastal Villages",
    start_time: "09:00",
    end_time: "18:00",
    resource_person: "Raksha"
  },
  {
    id: "event-4.2",
    sno: "4.2",
    activity: "Mass Community Awareness Event (Rally & People’s Assembly)",
    plannedPrograms: 2,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-07-20",
    place: "Colachel Harbour",
    start_time: "08:30",
    end_time: "13:30",
    resource_person: "E. Benit Shiny"
  },
  {
    id: "event-4.3",
    sno: "4.3",
    activity: "Inclusive Social Entitlement Camps",
    plannedPrograms: 84,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-08-05",
    place: "Muttom Block Office",
    start_time: "09:00",
    end_time: "17:00",
    resource_person: "A. Freeda"
  },
  {
    id: "event-4.4",
    sno: "4.4",
    activity: "Disaster Response / Relief to Most Marginalised",
    plannedPrograms: 300,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-09-01",
    place: "Coastal Shelters",
    start_time: "08:00",
    end_time: "20:00",
    resource_person: "Dr. Regin Mary"
  },
  {
    id: "event-5.1",
    sno: "5.1",
    activity: "Staff Capacity Building Training",
    plannedPrograms: 8,
    plannedParticipants: null,
    achievedPrograms: 2,
    achievedParticipants: null,
    event_date: "2026-09-15",
    place: "CARE Training Centre",
    start_time: "09:30",
    end_time: "17:30",
    resource_person: "External Resource Person"
  },
  {
    id: "event-5.2",
    sno: "5.2",
    activity: "Inter-State Staff Exposure Visit – Karnataka",
    plannedPrograms: 1,
    plannedParticipants: null,
    achievedPrograms: 0,
    achievedParticipants: null,
    event_date: "2026-10-10",
    place: "Bangalore / Mangalore",
    start_time: "08:00",
    end_time: "22:00",
    resource_person: "Karnataka NGO Coordinator"
  },
  {
    id: "event-5.3",
    sno: "5.3",
    activity: "Staff Review & Planning Meeting",
    plannedPrograms: 36,
    plannedParticipants: null,
    achievedPrograms: 25,
    achievedParticipants: null,
    event_date: "2026-11-05",
    place: "CARE Office",
    start_time: "10:00",
    end_time: "17:00",
    resource_person: "Dr. Regin Mary"
  }
];

const INITIAL_COLLECTIVES = [
  { id: 'cc-1', sno: '1', name: 'Arockiyapuram - 1', meetings_conducted: 4, participants_count: 117 },
  { id: 'cc-2', sno: '2', name: 'Manakudy 1', meetings_conducted: 3, participants_count: 38 },
  { id: 'cc-3', sno: '3', name: 'Manakudy 2', meetings_conducted: 2, participants_count: 16 },
  { id: 'cc-4', sno: '4', name: 'Puthenthurai - 1', meetings_conducted: 3, participants_count: 36 },
  { id: 'cc-5', sno: '5', name: 'Puthenthurai - 2', meetings_conducted: 1, participants_count: 21 },
  { id: 'cc-6', sno: '6', name: 'Kesavanputhenthurai', meetings_conducted: 3, participants_count: 70 },
  { id: 'cc-7', sno: '7', name: 'Rajakamangalamthurai 1', meetings_conducted: 4, participants_count: 74 },
  { id: 'cc-8', sno: '8', name: 'Rajakamangalamthurai 2', meetings_conducted: 1, participants_count: 20 },
  { id: 'cc-9', sno: '9', name: 'Simon colony', meetings_conducted: 1, participants_count: 20 },
  { id: 'cc-10', sno: '10', name: 'Kodimunai 1', meetings_conducted: 3, participants_count: 60 },
  { id: 'cc-11', sno: '11', name: 'Kodimunai 2', meetings_conducted: 3, participants_count: 47 }
];

const INITIAL_DOCUMENTS_LIST = [
  { id: 'doc-1', sno: '1', name: 'Aadhaar Card', description: 'Identity card with demographic and biometric data' },
  { id: 'doc-2', sno: '2', name: 'Ration Card', description: 'Government-issued document for purchasing subsidized food grains' },
  { id: 'doc-3', sno: '3', name: 'E-Epic', description: 'Digital voter identity card' },
  { id: 'doc-4', sno: '4', name: 'PAN Card', description: 'Permanent Account Number card for financial transactions' },
  { id: 'doc-5', sno: '5', name: 'Bank Account', description: 'Savings bank account details and passbook' },
  { id: 'doc-6', sno: '6', name: 'Birth Certificate', description: 'Official document registering birth details' },
  { id: 'doc-7', sno: '7', name: 'Community Certificate', description: 'Certificate stating community and caste category' }
];

const INITIAL_SCHEMES_LIST = [
  { id: 'sch-1', sno: '1', name: 'Old Age Pension', description: 'Monthly pension for senior citizens above 60' },
  { id: 'sch-2', sno: '2', name: 'Widow Pension', description: 'Financial support for widowed women' },
  { id: 'sch-3', sno: '3', name: 'Disability Pension', description: 'Financial support for differently-abled individuals' },
  { id: 'sch-4', sno: '4', name: 'Puthumai Penn Scheme', description: 'Financial assistance for girls pursuing higher education' },
  { id: 'sch-5', sno: '5', name: 'Tamil Puthalvan Scheme', description: 'Financial assistance for boys pursuing higher education' },
  { id: 'sch-6', sno: '6', name: 'CMCHIS', description: 'Chief Minister\'s Comprehensive Health Insurance Scheme' }
];

const INITIAL_OTHER_SERVICES = [
  { id: 'os-1', sno: '1', name: 'Lamination', description: 'Lamination services for document safety' },
  { id: 'os-2', sno: '2', name: 'E-Sevai Service Charges', description: 'Assistance with service charges for digital entitlements' },
  { id: 'os-3', sno: '3', name: 'Digital Safety Measures', description: 'Training/support for digital safety of files' }
];

const INITIAL_SEA_MEMBERS = [
  { id: 'sea-1', name: 'Stephen Rani E', details: 'Age: 54\nGender: Female\nContact Number: 9965707974\nVillage: Pozhikarai' },
  { id: 'sea-2', name: 'Caroline Beula R', details: 'Age: 42\nGender: Female\nContact Number: 7010156787\nVillage: Arockiyapuram' },
  { id: 'sea-3', name: 'Jasmine S', details: 'Age: 47\nGender: Female\nContact Number: 8610481420\nVillage: Manakudy' },
  { id: 'sea-4', name: 'Annal Anitha', details: 'Age: 54\nGender: Female\nContact Number: 8489807484\nVillage: Arockiyapuram' },
  { id: 'sea-5', name: 'Arul Mettil S', details: 'Age: 44\nGender: Female\nContact Number: 9363291711\nVillage: Rajakamangalam Thurai' },
  { id: 'sea-6', name: 'Regi', details: 'Age: 60\nGender: Female\nContact Number: 9442788685\nVillage: Rajakamangalam Thurai' },
  { id: 'sea-7', name: 'Malar Mathi', details: 'Age: 40\nGender: Female\nContact Number: 8807167184\nVillage: Kodimunai ' },
  { id: 'sea-8', name: 'Amala Nayagi', details: 'Age: 59\nGender: Female\nContact Number: 8300787953\nVillage: Manakudy' },
  { id: 'sea-9', name: 'Jenifer', details: 'Age: 36\nGender: Female\nContact Number: 8489097544\nVillage: Kodimunai ' },
  { id: 'sea-10', name: 'Fathima Mary', details: 'Age: 55\nGender: Female\nContact Number: 9486356868\nVillage: Puthenthurai' },
  { id: 'sea-11', name: 'Sahaya Gyana Farina S', details: 'Age: 34\nGender: Female\nContact Number: 9489263092\nVillage: Kesavanputhenthurai ' },
  { id: 'sea-12', name: 'Sumith Raj', details: 'Age: 30\nGender: Female\nContact Number: 8903992033\nVillage: Pallam' },
  { id: 'sea-13', name: 'Queen Jasintha J', details: 'Age: 54\nGender: Female\nContact Number: 6382570691\nVillage: Keezha Manakudy' },
  { id: 'sea-14', name: 'Jhonsy S.A', details: 'Age: 61\nGender: Female\nContact Number: 9655474782\nVillage: Keezha Manakudy' },
  { id: 'sea-15', name: 'Dhoni S', details: 'Age: 38\nGender: Female\nContact Number: 9500778467\nVillage: Kovalam' },
  { id: 'sea-16', name: 'Vijaya Rani S', details: 'Age: 47\nGender: Female\nContact Number: 9786460210\nVillage: Simon Colony' },
  { id: 'sea-17', name: 'Shanthi A', details: 'Age: 39\nGender: Female\nContact Number: 9488613981\nVillage: Vaniyakudi' },
  { id: 'sea-18', name: 'Fransiscal A', details: 'Age: 55\nGender: Female\nContact Number: 8098173221\nVillage: Kesavanputhenthurai ' },
  { id: 'sea-19', name: 'Anthoniyammal R', details: 'Age: 56\nGender: Female\nContact Number: 9486858564\nVillage: Rajakamangalam Thurai' },
  { id: 'sea-20', name: 'Inthirayath', details: 'Age: 72\nGender: Female\nContact Number: 9752095067\nVillage: Rajakamangalam Thurai' },
  { id: 'sea-21', name: 'Sahaya Fernisha J', details: 'Age: 34\nGender: Female\nContact Number: 9487830812\nVillage: Arockiyapuram' },
  { id: 'sea-22', name: 'Gilda L', details: 'Age: 50\nGender: Female\nContact Number: 9751993754\nVillage: Muttom' }
];

// ─── Image Upload Utility with Base64 Fallback ──────────────────────
const uploadEventImage = async (file: File, eventId: string): Promise<string> => {
  try {
    const supabase = getSupabase() as any;
    const fileExt = file.name.split('.').pop();
    const filePath = `event-${eventId}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('event-images')
      .upload(filePath, file);
      
    if (uploadError) throw uploadError;
    
    const { data } = supabase.storage
      .from('event-images')
      .getPublicUrl(filePath);
      
    return data.publicUrl;
  } catch (err) {
    console.warn("Supabase storage upload failed, falling back to Base64:", err);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

const formatDateDashes = (dateInput?: string | null): string => {
  if (!dateInput) return '—';
  const raw = String(dateInput).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-');
    return `${d}-${m}-${y}`;
  }
  const dt = new Date(raw);
  if (isNaN(dt.getTime())) return raw;
  const day = String(dt.getDate()).padStart(2, '0');
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const year = dt.getFullYear();
  return `${day}-${month}-${year}`;
};

const formatTime12Hr = (timeInput?: string | null): string => {
  if (!timeInput) return '—';
  const raw = String(timeInput).trim();
  if (!raw) return '—';
  if (/am|pm/i.test(raw)) return raw;
  let hhmm = raw;
  if (raw.includes('T')) {
    hhmm = raw.split('T')[1].slice(0, 5);
  }
  const match = hhmm.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return raw;
  let h = parseInt(match[1], 10);
  const m = match[2];
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${period}`;
};

const parseEventReportRow = (row: any, eventsList: any[]) => {
  let meta: any = {};
  let cleanResourcePerson = row.resource_person || '';
  if (cleanResourcePerson.includes('||META:')) {
    const parts = cleanResourcePerson.split('||META:');
    cleanResourcePerson = parts[0].trim();
    try {
      meta = JSON.parse(parts[1]);
    } catch (e) {}
  }
  const parentEvent = eventsList.find(ev => ev.id === row.event_id);
  const villageName = row.village || row.place || '—';
  const groupName = row.group_name || meta.group || '—';
  const staffName = row.staff_name || meta.staff || row.staff_email || '—';
  const eventType = row.event_type || parentEvent?.activity || '—';
  const maleCount = Number(row.male_participants ?? meta.m ?? 0) || 0;
  const femaleCount = Number(row.female_participants ?? meta.f ?? 0) || 0;
  const totalCount = Number(row.achieved_participants ?? (maleCount + femaleCount)) || 0;
  const images: string[] = Array.isArray(row.images)
    ? row.images
    : (typeof row.images === 'string' && row.images.trim() ? [row.images] : []);

  return {
    ...row,
    cleanResourcePerson,
    villageName,
    groupName,
    staffName,
    eventType,
    maleCount,
    femaleCount,
    totalCount,
    images,
    parentEvent,
  };
};

// ─── DB & UI Entity Mapping Helpers ─────────────────────────────────
const mapDbEventToUi = (db: any) => ({
  id: db.id,
  sno: db.sno,
  activity: db.activity,
  plannedPrograms: db.planned_programs,
  achievedPrograms: db.achieved_programs,
  plannedParticipants: db.planned_participants,
  achievedParticipants: db.achieved_participants,
  images: db.images || [],
  event_date: db.event_date || '',
  place: db.place || '',
  start_time: db.start_time || '',
  end_time: db.end_time || '',
  resource_person: db.resource_person || ''
});

const mapUiEventToDb = (ui: any) => ({
  sno: ui.sno,
  activity: ui.activity,
  planned_programs: ui.plannedPrograms || 0,
  achieved_programs: ui.achievedPrograms || 0,
  planned_participants: ui.plannedParticipants || 0,
  achieved_participants: ui.achievedParticipants || 0,
  images: ui.images || [],
  event_date: ui.event_date || null,
  place: ui.place || '',
  start_time: ui.start_time || '',
  end_time: ui.end_time || '',
  resource_person: ui.resource_person || ''
});

// ─── Sub-Modal: EditEventModal ──────────────────────────────────────
interface EditEventModalProps {
  event: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditEventModal({ event, onClose, onSave }: EditEventModalProps) {
  const [sno, setSno] = useState(event?.sno || '');
  const [activity, setActivity] = useState(event?.activity || '');
  const [plannedPrograms, setPlannedPrograms] = useState(event?.plannedPrograms?.toString() || '0');
  const [achievedPrograms, setAchievedPrograms] = useState(event?.achievedPrograms?.toString() || '0');
  const [plannedParticipants, setPlannedParticipants] = useState(event?.plannedParticipants?.toString() || '');
  const [achievedParticipants, setAchievedParticipants] = useState(event?.achievedParticipants?.toString() || '');
  const [eventDate, setEventDate] = useState(event?.event_date || '');
  const [place, setPlace] = useState(event?.place || '');
  const [startTime, setStartTime] = useState(event?.start_time || '');
  const [endTime, setEndTime] = useState(event?.end_time || '');
  const [resourcePerson, setResourcePerson] = useState(event?.resource_person || '');
  const [images, setImages] = useState<string[]>(event?.images || []);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const remainingSlots = 3 - images.length;
    if (remainingSlots <= 0) {
      alert("Maximum 3 images can be uploaded.");
      return;
    }
    setUploading(true);
    try {
      const newImages = [...images];
      const eventId = event?.id || 'temp-' + Date.now();
      const uploadCount = Math.min(files.length, remainingSlots);
      for (let i = 0; i < uploadCount; i++) {
        const url = await uploadEventImage(files[i], eventId);
        newImages.push(url);
      }
      setImages(newImages);
    } catch (err) {
      console.error("Failed to upload image:", err);
      alert("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (idx: number) => {
    setImages(images.filter((_, i) => i !== idx));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sno || !activity) {
      alert("Sl.no and Programme / Activity are required.");
      return;
    }
    onSave({
      ...event,
      sno,
      activity,
      plannedPrograms: parseInt(plannedPrograms, 10) || 0,
      achievedPrograms: parseInt(achievedPrograms, 10) || 0,
      plannedParticipants: plannedParticipants !== '' ? parseInt(plannedParticipants, 10) : null,
      achievedParticipants: achievedParticipants !== '' ? parseInt(achievedParticipants, 10) : null,
      images,
      event_date: eventDate,
      place,
      start_time: startTime,
      end_time: endTime,
      resource_person: resourcePerson
    });
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px',
      }}
      onClick={onClose}
    >
      <form
        onSubmit={handleFormSubmit}
        style={{
          width: '100%', maxWidth: '520px', background: 'white', borderRadius: '20px',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column',
          overflow: 'hidden', animation: 'scaleInModal 200ms ease',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>
            {event ? '📝 Edit Programme / Activity' : '➕ Add Programme / Activity'}
          </h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto', maxHeight: '70vh' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="text" placeholder="1.1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none', background: '#f8fafc' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Programme / Activity Name</label>
              <input type="text" placeholder="Enter event description..." value={activity} onChange={e => setActivity(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Planned Programs</label>
              <input type="number" value={plannedPrograms} onChange={e => setPlannedPrograms(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Achieved Programs</label>
              <input type="number" value={achievedPrograms} onChange={e => setAchievedPrograms(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Planned Participants</label>
              <input type="number" placeholder="e.g. 6000" value={plannedParticipants} onChange={e => setPlannedParticipants(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Achieved Participants</label>
              <input type="number" placeholder="e.g. 6528" value={achievedParticipants} onChange={e => setAchievedParticipants(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Event Date</label>
              <input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Place</label>
              <input type="text" placeholder="e.g. Muttom" value={place} onChange={e => setPlace(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Start Time</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>End Time</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Resource Person</label>
            <input type="text" placeholder="e.g. Dr. Regin Mary" value={resourcePerson} onChange={e => setResourcePerson(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Event Images (Max 3)</label>
            {images.length > 0 && (
              <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                {images.map((url, idx) => (
                  <div key={idx} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                    <img src={url} alt="Event" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button type="button" onClick={() => handleRemoveImage(idx)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(239, 68, 68, 0.9)', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}><X size={12} /></button>
                  </div>
                ))}
              </div>
            )}
            {images.length < 3 && (
              <div style={{ position: 'relative' }}>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={uploading} style={{ display: 'none' }} id="event-image-input" />
                <label htmlFor="event-image-input" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', border: '2px dashed #cbd5e1', borderRadius: '12px', cursor: uploading ? 'not-allowed' : 'pointer', background: '#f8fafc', transition: 'all 150ms', gap: '6px' }}>
                  {uploading ? (
                    <>
                      <div className="animate-spin" style={{ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid rgba(42,157,143,0.2)', borderTopColor: '#2A9D8F' }} />
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={24} color="#64748b" />
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#475569' }}>Click to upload images</span>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Up to {3 - images.length} image(s) (JPG, PNG)</span>
                    </>
                  )}
                </label>
              </div>
            )}
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Event</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EditStaffModal ──────────────────────────────────────
interface EditStaffModalProps {
  staff: any | null;
  onClose: () => void;
  onSave: (data: any, password?: string) => void;
}

function EditStaffModal({ staff, onClose, onSave }: EditStaffModalProps) {
  const [password, setPassword] = useState(staff?.plain_password || '');
  const [showPassword, setShowPassword] = useState(false);
  const [sno, setSno] = useState(staff?.sno?.toString() || '');
  const [name, setName] = useState(staff?.name || '');
  const [bloodGroup, setBloodGroup] = useState(staff?.bloodGroup || staff?.blood_group || '');
  const [qualification, setQualification] = useState(staff?.qualification || '');
  const [phone, setPhone] = useState(staff?.phone || '');
  const [designation, setDesignation] = useState(staff?.designation || '');
  const [joiningDate, setJoiningDate] = useState(staff?.joiningDate || staff?.joining_date || '');
  const [workExperience, setWorkExperience] = useState(staff?.workExperience || staff?.work_experience || '');
  const [email, setEmail] = useState(staff?.email || '');
  const [hamletCodes, setHamletCodes] = useState(staff?.assigned_hamlet_codes || '');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) {
      alert("Name and Email are required.");
      return;
    }
    onSave({
      ...staff,
      sno: parseInt(sno, 10) || Math.floor(Math.random() * 100) + 10,
      name,
      bloodGroup,
      qualification,
      phone,
      designation,
      joiningDate,
      workExperience,
      email,
      plain_password: password,
      assigned_hamlet_codes: hamletCodes
    }, password);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '500px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{staff ? '📝 Edit CARE Staff Member' : '➕ Add CARE Staff Member'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto', maxHeight: '70vh' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="number" placeholder="1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Full Name</label>
              <input type="text" placeholder="e.g. REGIN MARY" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Designation</label>
              <input type="text" placeholder="e.g. Executive Director" value={designation} onChange={e => setDesignation(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Blood Group</label>
              <input type="text" placeholder="e.g. B+" value={bloodGroup} onChange={e => setBloodGroup(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Qualification</label>
            <input type="text" placeholder="e.g. M.S.W, B.Ed" value={qualification} onChange={e => setQualification(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Phone Number</label>
              <input type="text" placeholder="e.g. 9443728367" value={phone} onChange={e => setPhone(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Email Address</label>
              <input type="email" placeholder="e.g. regin@gmail.com" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Password (For Login/View)</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', paddingRight: '40px' }} required={!staff} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Assigned Hamlet Codes</label>
              <input type="text" placeholder="e.g. 1.1, 1.2" value={hamletCodes} onChange={e => setHamletCodes(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Joining Date</label>
              <input type="date" value={joiningDate} onChange={e => setJoiningDate(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Work Experience</label>
              <input type="text" placeholder="e.g. 5 years" value={workExperience} onChange={e => setWorkExperience(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Staff</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EditDocumentListModal ──────────────────────────────
interface EditDocumentListModalProps {
  document: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditDocumentListModal({ document, onClose, onSave }: EditDocumentListModalProps) {
  const [sno, setSno] = useState(document?.sno || '');
  const [name, setName] = useState(document?.name || '');
  const [description, setDescription] = useState(document?.description || '');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert("Name is required.");
      return;
    }
    onSave({ ...document, sno, name, description });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '440px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{document ? '📝 Edit Document' : '➕ Add Document'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="text" placeholder="1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Document Name</label>
              <input type="text" placeholder="e.g. Aadhaar Card" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Description</label>
            <textarea placeholder="Enter description..." value={description} onChange={e => setDescription(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', height: '96px', outline: 'none' }}></textarea>
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Document</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EditSchemeListModal ────────────────────────────────
interface EditSchemeListModalProps {
  scheme: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditSchemeListModal({ scheme, onClose, onSave }: EditSchemeListModalProps) {
  const [sno, setSno] = useState(scheme?.sno || '');
  const [name, setName] = useState(scheme?.name || '');
  const [description, setDescription] = useState(scheme?.description || '');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert("Name is required.");
      return;
    }
    onSave({ ...scheme, sno, name, description });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '440px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{scheme ? '📝 Edit Scheme' : '➕ Add Scheme'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="text" placeholder="1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Scheme Name</label>
              <input type="text" placeholder="e.g. Old Age Pension" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Description</label>
            <textarea placeholder="Enter description..." value={description} onChange={e => setDescription(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', height: '96px', outline: 'none' }}></textarea>
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Scheme</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EditCollectiveModal ────────────────────────────────
interface EditCollectiveModalProps {
  collective: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditCollectiveModal({ collective, onClose, onSave }: EditCollectiveModalProps) {
  const [sno, setSno] = useState(collective?.sno || '');
  const [name, setName] = useState(collective?.name || '');
  const [membershipCount, setMembershipCount] = useState(collective?.membership_count?.toString() || '0');
  const [meetingsConducted, setMeetingsConducted] = useState(collective?.meetings_conducted?.toString() || '0');
  const [participantsCount, setParticipantsCount] = useState(collective?.participants_count?.toString() || '0');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert("Name is required.");
      return;
    }
    onSave({
      ...collective,
      sno,
      name,
      membership_count: parseInt(membershipCount, 10) || 0,
      meetings_conducted: parseInt(meetingsConducted, 10) || 0,
      participants_count: parseInt(participantsCount, 10) || 0
    });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '440px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{collective ? '📝 Edit Collective' : '➕ Add Collective'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="text" placeholder="1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Collective Name</label>
              <input type="text" placeholder="e.g. CC Muthamizh" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Membership Count</label>
              <input type="number" value={membershipCount} onChange={e => setMembershipCount(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Meetings Conducted</label>
              <input type="number" value={meetingsConducted} onChange={e => setMeetingsConducted(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Participants Count</label>
              <input type="number" value={participantsCount} onChange={e => setParticipantsCount(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Collective</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EditOtherServicesModal ─────────────────────────────
interface EditOtherServicesModalProps {
  service: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditOtherServicesModal({ service, onClose, onSave }: EditOtherServicesModalProps) {
  const [sno, setSno] = useState(service?.sno || '');
  const [name, setName] = useState(service?.name || '');
  const [description, setDescription] = useState(service?.description || '');

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert("Name is required.");
      return;
    }
    onSave({ ...service, sno, name, description });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '440px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{service ? '📝 Edit Service Option' : '➕ Add Service Option'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Sl. No</label>
              <input type="text" placeholder="1" value={sno} onChange={e => setSno(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Service Name</label>
              <input type="text" placeholder="e.g. Lamination" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem' }} required />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Description</label>
            <textarea placeholder="Enter description..." value={description} onChange={e => setDescription(e.target.value)} style={{ width: '100%', padding: '8px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.86rem', outline: 'none' }}></textarea>
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Service</button>
        </div>
      </form>
    </div>
  );
}

// ─── Sub-Modal: EventDetailModal ────────────────────────────────────
interface EventDetailModalProps {
  event: any;
  onClose: () => void;
  onLogChange?: () => void;
}

function EventDetailModal({ event, onClose, onLogChange }: EventDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'logs'>('details');
  const [logs, setLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [reportType, setReportType] = useState<'daily' | 'monthly' | 'quarterly' | 'duration'>('daily');
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editLogForm, setEditLogForm] = useState<any>({});
  
  const combinedImages = [
    ...(event.images || []).map((img: string) => ({ url: img, type: 'event' })),
    ...logs.flatMap((log: any) => (log.images || []).map((img: string) => ({ url: img, type: 'log', logId: log.id })))
  ];
  
  const [expandedImage, setExpandedImage] = useState<{url: string, type: string, logId?: string} | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleAddGalleryImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploadingImage(true);
    try {
      const url = await uploadEventImage(file, event.id);
      const supabase = getSupabase() as any;
      const newImages = [...(event.images || []), url];
      
      const { error } = await supabase.from('events').update({ images: newImages }).eq('id', event.id);
      if (error) throw error;
      
      if (onLogChange) onLogChange();
    } catch (err) {
      console.error(err);
      alert('Failed to upload image.');
    }
    setIsUploadingImage(false);
  };
  
  const handleDeleteGalleryImage = async () => {
    if (!expandedImage) return;
    if (!confirm('Are you sure you want to delete this image?')) return;
    
    try {
      const supabase = getSupabase() as any;
      if (expandedImage.type === 'event') {
        const newImages = (event.images || []).filter((img: string) => img !== expandedImage.url);
        const { error } = await supabase.from('events').update({ images: newImages }).eq('id', event.id);
        if (error) throw error;
      } else if (expandedImage.type === 'log' && expandedImage.logId) {
        const log = logs.find(l => l.id === expandedImage.logId);
        if (log) {
          const newImages = (log.images || []).filter((img: string) => img !== expandedImage.url);
          const { error } = await supabase.from('event_reports').update({ images: newImages }).eq('id', expandedImage.logId);
          if (error) throw error;
          
          setLogs(logs.map(l => l.id === expandedImage.logId ? { ...l, images: newImages } : l));
        }
      }
      
      setExpandedImage(null);
      if (onLogChange) onLogChange();
    } catch (err) {
      console.error(err);
      alert('Failed to delete image.');
    }
  };

  const handleDeleteLog = async (logId: string, logParticipants: number) => {
    if (!confirm('Are you sure you want to delete this log?')) return;
    try {
      const supabase = getSupabase() as any;
      const { error } = await supabase.from('event_reports').delete().eq('id', logId);
      if (error) throw error;
      
      const newLogs = logs.filter((l: any) => l.id !== logId);
      setLogs(newLogs);
      
      const { data: eventData } = await supabase.from('events').select('achieved_programs, achieved_participants').eq('id', event.id).single();
      if (eventData) {
        await supabase.from('events').update({
          achieved_programs: Math.max(0, (eventData.achieved_programs || 0) - 1),
          achieved_participants: Math.max(0, (eventData.achieved_participants || 0) - logParticipants)
        }).eq('id', event.id);
      }
      
      if (onLogChange) onLogChange();
    } catch (err) {
      console.error(err);
      alert('Failed to delete log.');
    }
  };

  const handleSaveLog = async () => {
    try {
      const supabase = getSupabase() as any;
      const originalLog = logs.find(l => l.id === editingLogId);
      const participantDiff = (parseInt(editLogForm.achieved_participants) || 0) - (originalLog.achieved_participants || 0);
      
      const { error } = await supabase.from('event_reports').update({
        event_date: editLogForm.event_date,
        place: editLogForm.place,
        start_time: editLogForm.start_time,
        end_time: editLogForm.end_time,
        achieved_participants: parseInt(editLogForm.achieved_participants) || 0,
        resource_person: editLogForm.resource_person
      }).eq('id', editingLogId);
      
      if (error) throw error;
      
      setLogs(logs.map(l => l.id === editingLogId ? { ...l, ...editLogForm, achieved_participants: parseInt(editLogForm.achieved_participants) || 0 } : l));
      setEditingLogId(null);
      
      if (participantDiff !== 0) {
        const { data: eventData } = await supabase.from('events').select('achieved_participants').eq('id', event.id).single();
        if (eventData) {
          await supabase.from('events').update({
            achieved_participants: Math.max(0, (eventData.achieved_participants || 0) + participantDiff)
          }).eq('id', event.id);
        }
        if (onLogChange) onLogChange();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update log.');
    }
  };

  useEffect(() => {
    const fetchLogs = async () => {
      setLoadingLogs(true);
      try {
        const supabase = getSupabase() as any;
        const { data } = await supabase.from('event_reports').select('*').eq('event_id', event.id).order('created_at', { ascending: false });
        if (data) setLogs(data);
      } catch (err) {
        console.error(err);
      }
      setLoadingLogs(false);
    };
    fetchLogs();
  }, [event.id]);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [reportMonth, setReportMonth] = useState('2026-07');
  const [reportQuarter, setReportQuarter] = useState('Q1-2026');
  const [reportStart, setReportStart] = useState('');
  const [reportEnd, setReportEnd] = useState('');

  const handleDownloadReport = () => {
    let reportText = `==================================================\n`;
    reportText += `                CARE PROJECT REPORT               \n`;
    reportText += `==================================================\n\n`;
    reportText += `Activity Name   : ${event.activity}\n`;
    reportText += `Sl. No          : ${event.sno}\n`;
    reportText += `Date            : ${event.event_date || 'N/A'}\n`;
    reportText += `Place           : ${event.place || 'N/A'}\n`;
    reportText += `Timings         : ${event.start_time || 'N/A'} - ${event.end_time || 'N/A'}\n`;
    reportText += `Resource Person : ${event.resource_person || 'N/A'}\n\n`;
    reportText += `PROGRAM STATUS:\n`;
    reportText += `- Planned Programs: ${event.plannedPrograms || 0}\n`;
    reportText += `- Achieved Programs: ${event.achievedPrograms || 0}\n`;
    const pct = event.plannedPrograms ? Math.round((event.achievedPrograms / event.plannedPrograms) * 100) : 0;
    reportText += `- Completion Rate : ${pct}%\n\n`;
    reportText += `PARTICIPANT STATUS:\n`;
    reportText += `- Planned Participants: ${event.plannedParticipants || 'N/A'}\n`;
    reportText += `- Achieved Participants: ${event.achievedParticipants || 'N/A'}\n\n`;
    reportText += `==================================================\n`;
    reportText += `Report Duration  : ${reportType.toUpperCase()}\n`;
    if (reportType === 'daily') reportText += `Selected Date    : ${reportDate}\n`;
    if (reportType === 'monthly') reportText += `Selected Month   : ${reportMonth}\n`;
    if (reportType === 'quarterly') reportText += `Selected Quarter : ${reportQuarter}\n`;
    if (reportType === 'duration') reportText += `Selected Range   : ${reportStart} to ${reportEnd}\n`;
    reportText += `Report Generated : ${new Date().toLocaleString()}\n`;
    reportText += `==================================================\n`;
    
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CARE_Report_${event.sno || 'event'}_${reportType}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <div style={{ width: '100%', maxWidth: '600px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>📋 Detailed Event Page - {event.sno}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
          <button type="button" onClick={() => setActiveTab('details')} style={{ flex: 1, padding: '14px', background: activeTab === 'details' ? 'white' : 'transparent', borderBottom: activeTab === 'details' ? '2.5px solid #2A9D8F' : '2.5px solid transparent', color: activeTab === 'details' ? '#1B3A5C' : '#64748b', fontWeight: 700, fontSize: '0.9rem', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer', transition: 'all 200ms' }}>Details & Report</button>
          <button type="button" onClick={() => setActiveTab('logs')} style={{ flex: 1, padding: '14px', background: activeTab === 'logs' ? 'white' : 'transparent', borderBottom: activeTab === 'logs' ? '2.5px solid #2A9D8F' : '2.5px solid transparent', color: activeTab === 'logs' ? '#1B3A5C' : '#64748b', fontWeight: 700, fontSize: '0.9rem', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer', transition: 'all 200ms' }}>Staff Logs</button>
        </div>
        
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px', overflowY: 'auto', maxHeight: '70vh' }}>
          {activeTab === 'details' && (
            <>
              <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 4px' }}>{event.activity}</h4>
            <span style={{ fontSize: '0.75rem', background: '#e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>Activity {event.sno}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Date</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{event.event_date || '—'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Place</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{event.place || '—'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Timings</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>
                {event.start_time ? `${event.start_time} - ${event.end_time}` : '—'}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Resource Person</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{event.resource_person || '—'}</p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Programs (Planned/Achieved)</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>
                {event.plannedPrograms || 0} / {event.achievedPrograms || 0}
              </p>
            </div>
            <div>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Participants (Planned/Achieved)</p>
              <p style={{ fontSize: '0.88rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>
                {event.plannedParticipants || '—'} / {event.achievedParticipants || '—'}
              </p>
            </div>
          </div>

          {combinedImages.length > 0 && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Event Gallery</p>
                <div>
                  <input type="file" id="gallery-upload" style={{ display: 'none' }} accept="image/*" onChange={handleAddGalleryImage} />
                  <button type="button" disabled={isUploadingImage} onClick={() => document.getElementById('gallery-upload')?.click()} style={{ background: 'transparent', border: 'none', color: '#2A9D8F', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Plus size={14} /> {isUploadingImage ? 'Uploading...' : 'Add Image'}
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {combinedImages.map((img: any, idx: number) => (
                  <img key={idx} src={img.url} alt="Event detail" style={{ width: '100px', height: '70px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => setExpandedImage(img)} />
                ))}
              </div>
            </div>
          )}
          {combinedImages.length === 0 && (
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                 <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Event Gallery</p>
                 <div>
                   <input type="file" id="gallery-upload" style={{ display: 'none' }} accept="image/*" onChange={handleAddGalleryImage} />
                   <button type="button" disabled={isUploadingImage} onClick={() => document.getElementById('gallery-upload')?.click()} style={{ background: 'transparent', border: 'none', color: '#2A9D8F', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                     <Plus size={14} /> {isUploadingImage ? 'Uploading...' : 'Add Image'}
                   </button>
                 </div>
               </div>
               <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>No images in gallery</p>
             </div>
          )}

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
            <h5 style={{ fontSize: '0.84rem', fontWeight: 800, color: '#1e293b', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>📑 Report Generation Options</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                {['daily', 'monthly', 'quarterly', 'duration'].map((type) => (
                  <label key={type} style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', color: '#374151' }}>
                    <input type="radio" name="reportType" checked={reportType === type} onChange={() => setReportType(type as any)} />
                    <span style={{ textTransform: 'capitalize' }}>{type === 'duration' ? 'Any duration' : type}</span>
                  </label>
                ))}
              </div>

              <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                {reportType === 'daily' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Select Date</label>
                    <input type="date" value={reportDate} onChange={e => setReportDate(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', width: '100%', maxWidth: '200px' }} />
                  </div>
                )}
                {reportType === 'monthly' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Select Month</label>
                    <input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', width: '100%', maxWidth: '200px' }} />
                  </div>
                )}
                {reportType === 'quarterly' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Select Quarter</label>
                    <select value={reportQuarter} onChange={e => setReportQuarter(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', width: '100%', maxWidth: '200px' }}>
                      <option value="Q1-2026">Q1 (Jan - Mar 2026)</option>
                      <option value="Q2-2026">Q2 (Apr - Jun 2026)</option>
                      <option value="Q3-2026">Q3 (Jul - Sep 2026)</option>
                      <option value="Q4-2026">Q4 (Oct - Dec 2026)</option>
                    </select>
                  </div>
                )}
                {reportType === 'duration' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Start Date</label>
                      <input type="date" value={reportStart} onChange={e => setReportStart(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>End Date</label>
                      <input type="date" value={reportEnd} onChange={e => setReportEnd(e.target.value)} style={{ padding: '6px 10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem' }} />
                    </div>
                  </div>
                )}
              </div>

              <button type="button" onClick={handleDownloadReport} style={{ background: '#2A9D8F', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 2px 4px rgba(42,157,143,0.2)', width: '100%', maxWidth: '180px', marginTop: '4px' }}>Generate Report</button>
            </div>
          </div>
          </>
          )}

          {activeTab === 'logs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loadingLogs ? (
                <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem', padding: '20px 0' }}>Loading logs...</p>
              ) : logs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 0', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                  <p style={{ margin: 0, color: '#64748b', fontWeight: 600, fontSize: '0.9rem' }}>No staff logs found for this event.</p>
                </div>
              ) : (
                logs.map((log: any) => (
                  <div key={log.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2A9D8F', background: 'rgba(42,157,143,0.1)', padding: '3px 8px', borderRadius: '4px' }}>
                          {log.staff_name ? `${log.staff_name} (${log.staff_email})` : log.staff_email}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>{new Date(log.created_at).toLocaleString()}</span>
                        {editingLogId !== log.id && (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => { setEditingLogId(log.id); setEditLogForm(log); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }} title="Edit log"><Pencil size={14} /></button>
                            <button onClick={() => handleDeleteLog(log.id, log.achieved_participants || 0)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Delete log"><Trash2 size={14} /></button>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {editingLogId === log.id ? (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Date</label>
                          <input type="date" value={editLogForm.event_date || ''} onChange={e => setEditLogForm({...editLogForm, event_date: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Place</label>
                          <input type="text" value={editLogForm.place || ''} onChange={e => setEditLogForm({...editLogForm, place: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Start Time</label>
                          <input type="time" value={editLogForm.start_time || ''} onChange={e => setEditLogForm({...editLogForm, start_time: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>End Time</label>
                          <input type="time" value={editLogForm.end_time || ''} onChange={e => setEditLogForm({...editLogForm, end_time: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Participants</label>
                          <input type="number" value={editLogForm.achieved_participants || 0} onChange={e => setEditLogForm({...editLogForm, achieved_participants: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 700 }}>Resource Person</label>
                          <input type="text" value={editLogForm.resource_person || ''} onChange={e => setEditLogForm({...editLogForm, resource_person: e.target.value})} style={{ width: '100%', padding: '6px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.8rem' }} />
                        </div>
                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                          <button onClick={() => setEditingLogId(null)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', color: '#64748b', fontSize: '0.8rem', cursor: 'pointer' }}>Cancel</button>
                          <button onClick={handleSaveLog} style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', background: '#2A9D8F', color: 'white', fontSize: '0.8rem', cursor: 'pointer' }}>Save</button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                        <div>
                          <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Date</p>
                          <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{log.event_date || '—'}</p>
                        </div>
                        <div>
                          <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Place</p>
                          <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{log.place || '—'}</p>
                        </div>
                        <div>
                          <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Timings</p>
                          <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{log.start_time || '—'} to {log.end_time || '—'}</p>
                        </div>
                        <div>
                          <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Participants</p>
                          <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{log.achieved_participants || 0}</p>
                        </div>
                        <div style={{ gridColumn: 'span 2' }}>
                          <p style={{ fontSize: '0.7rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Resource Person</p>
                          <p style={{ fontSize: '0.85rem', color: '#1e293b', margin: '2px 0 0', fontWeight: 600 }}>{log.resource_person || '—'}</p>
                        </div>
                      </div>
                    )}
                    
                    {log.images && log.images.length > 0 && (
                      <div>
                        <p style={{ fontSize: '0.7rem', color: '#64748b', margin: '0 0 6px', fontWeight: 700, textTransform: 'uppercase' }}>Attachments</p>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          {log.images.map((img: string, i: number) => (
                            <img key={i} src={img} alt="Log attachment" style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => setExpandedImage({ url: img, type: 'log', logId: log.id })} />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Close</button>
        </div>
      </div>
      {expandedImage && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', flexDirection: 'column' }} onClick={() => setExpandedImage(null)}>
          <div style={{ alignSelf: 'flex-end', marginBottom: '10px' }}>
             <button onClick={(e) => { e.stopPropagation(); handleDeleteGalleryImage(); }} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', marginRight: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}><Trash2 size={16} /> Delete</button>
             <button onClick={() => setExpandedImage(null)} style={{ background: 'white', color: 'black', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'inline-flex' }}><X size={20} /></button>
          </div>
          <img src={expandedImage.url} alt="Expanded gallery" style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: '8px' }} onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}

// ─── Sub-Modal: EditSeaMemberModal ──────────────────────────────
interface EditSeaMemberModalProps {
  member: any | null;
  onClose: () => void;
  onSave: (data: any) => void;
}

function EditSeaMemberModal({ member, onClose, onSave }: EditSeaMemberModalProps) {
  const [name, setName] = useState(member?.name || '');
  
  // Parse initial details into key-value pairs
  const [detailsList, setDetailsList] = useState<{key: string, value: string}[]>(() => {
    const initialDetails = member?.details || '';
    if (!initialDetails.trim()) {
      return [
        { key: 'Age', value: '' },
        { key: 'Gender', value: '' },
        { key: 'Contact Number', value: '' },
        { key: 'Village', value: '' }
      ];
    }
    const parts = initialDetails.split('\n').filter(Boolean);
    return parts.map((p: string) => {
      const idx = p.indexOf(':');
      if (idx > -1) {
        return { key: p.substring(0, idx).trim(), value: p.substring(idx + 1).trim() };
      }
      return { key: 'Detail', value: p.trim() };
    });
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      alert("Name is required.");
      return;
    }
    
    // Construct details string
    const validDetails = detailsList.filter(d => d.key.trim() && d.value.trim());
    const details = validDetails.map(d => `${d.key.trim()}: ${d.value.trim()}`).join('\n');

    onSave({
      ...member,
      name,
      details
    });
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.4)', backdropFilter: 'blur(10px)', padding: '20px' }} onClick={(e) => { e.stopPropagation(); onClose(); }}>
      <form onSubmit={handleFormSubmit} style={{ width: '100%', maxWidth: '500px', background: 'white', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onClick={e => e.stopPropagation()}>
        <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0 }}>{member ? '📝 Edit SEA Member' : '➕ Add SEA Member'}</h3>
          <button type="button" onClick={onClose} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', maxHeight: '70vh' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>Full Name</label>
            <input type="text" placeholder="e.g. John Doe" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.9rem' }} required />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', margin: 0 }}>Details</label>
              <button 
                type="button" 
                onClick={() => setDetailsList([...detailsList, { key: '', value: '' }])} 
                style={{ background: '#f1f5f9', color: '#1B3A5C', border: 'none', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={14} /> Add Detail
              </button>
            </div>
            
            {detailsList.map((detail, index) => (
              <div key={index} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input 
                  type="text" 
                  placeholder="Field (e.g. Age)" 
                  value={detail.key} 
                  onChange={e => {
                    const newList = [...detailsList];
                    newList[index].key = e.target.value;
                    setDetailsList(newList);
                  }} 
                  style={{ width: '40%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem' }} 
                />
                <input 
                  type="text" 
                  placeholder="Value" 
                  value={detail.value} 
                  onChange={e => {
                    const newList = [...detailsList];
                    newList[index].value = e.target.value;
                    setDetailsList(newList);
                  }} 
                  style={{ width: '60%', padding: '10px 12px', border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.85rem' }} 
                />
                <button 
                  type="button" 
                  onClick={() => {
                    const newList = detailsList.filter((_, i) => i !== index);
                    setDetailsList(newList);
                  }} 
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Remove detail"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {detailsList.length === 0 && (
              <div style={{ padding: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                No details added yet. Click "Add Detail" to add some.
              </div>
            )}
          </div>
        </div>
        <div style={{ background: '#f8fafc', padding: '16px 24px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: '8px', border: '1.5px solid #e2e8f0', background: 'white', color: '#64748b', fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" style={{ padding: '8px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>Save Member</button>
        </div>
      </form>
    </div>
  );
}

// ─── Staff & Event Details Modal ───────────────────────────────────
function StaffDetailsModal({ onClose, initialTab = 'staff' }: { onClose: () => void, initialTab?: 'staff' | 'events' | 'collectives' | 'attendance' | 'sea_members' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  
  // ─── ALL STATE DECLARATIONS FIRST ────────────────────────────
  const [eventsList, setEventsList] = useState<any[]>([]);
  const [eventReportsList, setEventReportsList] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [collectivesList, setCollectivesList] = useState<any[]>([]);
  const [ccMeetingsLog, setCcMeetingsLog] = useState<any[]>([]);
  const [ccSubTab, setCcSubTab] = useState<'meetings' | 'groups'>('meetings');
  const [ccGroupFilter, setCcGroupFilter] = useState<string>('all');
  const [ccFromDate, setCcFromDate] = useState<string>('');
  const [ccToDate, setCcToDate] = useState<string>('');
  const [appliedCcFilters, setAppliedCcFilters] = useState({ group: 'all', fromDate: '', toDate: '' });
  const [isEditCcLogModalOpen, setIsEditCcLogModalOpen] = useState(false);
  const [editingCcLog, setEditingCcLog] = useState<any>(null);
  const [viewingCcLog, setViewingCcLog] = useState<any>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [editingAttendance, setEditingAttendance] = useState<any>(null);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [newHoliday, setNewHoliday] = useState('');
  const [newHolidayDesc, setNewHolidayDesc] = useState('');
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  // @ts-ignore
  const [staffUsersList, setStaffUsersList] = useState<any[]>([]);
  const [attendanceStaffFilter, setAttendanceStaffFilter] = useState<string>('all');
  const [attendanceSubTab, setAttendanceSubTab] = useState<'date_wise' | 'monthly' | 'staff_wise' | 'holidays'>('monthly');
  const [attendanceSelectedDate, setAttendanceSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceMonth, setAttendanceMonth] = useState<string>(String(new Date().getMonth()));
  const [attendanceYear, setAttendanceYear] = useState<string>(String(new Date().getFullYear()));
  const [seaMembersList, setSeaMembersList] = useState<any[]>([]);
  const [selectedSeaMember, setSelectedSeaMember] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUsingDb, setIsUsingDb] = useState(false);
  // Modals
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [isEditEventOpen, setIsEditEventOpen] = useState(false);
  const [detailedEvent, setDetailedEvent] = useState<any | null>(null);
  const [eventSubTab, setEventSubTab] = useState<'detailed_report' | 'summary' | 'staff_wise'>('detailed_report');
  const [eventStartDate, setEventStartDate] = useState<string>('');
  const [eventEndDate, setEventEndDate] = useState<string>('');
  const [evReportFromDate, setEvReportFromDate] = useState<string>('');
  const [evReportToDate, setEvReportToDate] = useState<string>('');
  const [evReportVillage, setEvReportVillage] = useState<string>('all');
  const [evReportGroup, setEvReportGroup] = useState<string>('all');
  const [evReportType, setEvReportType] = useState<string>('all');
  const [evReportStaff, setEvReportStaff] = useState<string>('all');
  const [evReportMonth, setEvReportMonth] = useState<string>('all');
  const [appliedEvFilters, setAppliedEvFilters] = useState({
    fromDate: '',
    toDate: '',
    village: 'all',
    group: 'all',
    eventType: 'all',
    staff: 'all',
    month: 'all'
  });
  const [viewingEventReport, setViewingEventReport] = useState<any | null>(null);
  const [editingEventReport, setEditingEventReport] = useState<any | null>(null);
  const [isEditEventReportOpen, setIsEditEventReportOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any | null>(null);
  const [isEditStaffOpen, setIsEditStaffOpen] = useState(false);
  const [editingCollective, setEditingCollective] = useState<any | null>(null);
  const [isEditCollectiveOpen, setIsEditCollectiveOpen] = useState(false);
  const [editingSeaMember, setEditingSeaMember] = useState<any | null>(null);
  const [isEditSeaMemberOpen, setIsEditSeaMemberOpen] = useState(false);

  // ─── HELPER FUNCTIONS (after all state) ──────────────────────
  // Dynamic staff filtering: only show data for staff who currently exist in staffList
  const isExcluded = (s: any) => {
    if ((s.name || '').toLowerCase().includes('regin mary')) return true;
    return false;
  };

  const activeStaffEmails = new Set(
    staffList
      .filter(s => !isExcluded(s))
      .map(s => (s.email || '').toLowerCase())
      .filter(Boolean)
  );
  
  const activeStaffNames = staffList
    .filter(s => !isExcluded(s))
    .map(s => (s.name || '').toLowerCase())
    .filter(Boolean);
      
  const isStaffActive = (name?: string, email?: string) => {
    const e = (email || '').toLowerCase();
    const n = (name || '').toLowerCase();
    if (e && activeStaffEmails.has(e)) return true;
    if (n && activeStaffNames.some(activeName => activeName.includes(n) || n.includes(activeName))) return true;
    
    // Fallback: match email prefix against active staff names (useful for alternative auth emails)
    if (e) {
      const emailPrefix = e.split('@')[0];
      if (emailPrefix && activeStaffNames.some(activeName => activeName.includes(emailPrefix))) return true;
    }
    return false;
  };

  const getFilteredCcMeetings = () => {
    let filtered = [...ccMeetingsLog];
    if (appliedCcFilters.group && appliedCcFilters.group !== 'all') {
      filtered = filtered.filter(l =>
        (l.collective_name || '').toLowerCase() === appliedCcFilters.group.toLowerCase() ||
        l.collective_id === appliedCcFilters.group
      );
    }
    if (appliedCcFilters.fromDate) {
      const from = new Date(appliedCcFilters.fromDate);
      from.setHours(0, 0, 0, 0);
      filtered = filtered.filter(l => {
        if (!l.meeting_date) return false;
        const d = new Date(l.meeting_date);
        return !isNaN(d.getTime()) && d >= from;
      });
    }
    if (appliedCcFilters.toDate) {
      const to = new Date(appliedCcFilters.toDate);
      to.setHours(23, 59, 59, 999);
      filtered = filtered.filter(l => {
        if (!l.meeting_date) return false;
        const d = new Date(l.meeting_date);
        return !isNaN(d.getTime()) && d <= to;
      });
    }
    return filtered;
  };
  const filteredCcMeetings = getFilteredCcMeetings();

  const attendanceStaffList = staffList.filter(s => !isExcluded(s));
  const activeStaffUsersList = staffUsersList.filter(s => isStaffActive(s.name, s.email));
  const activeAttendanceList = attendanceList.filter(log => isStaffActive(log.staff_name, log.email));

  const handleAddHoliday = () => { if (newHoliday && !holidays.includes(newHoliday)) setHolidays([...holidays, newHoliday]); setNewHoliday(''); };
  const handleRemoveHoliday = (h: string) => setHolidays(holidays.filter(x => x !== h));
  const handleSaveAttendance = async (data: any) => { 
    setLoading(true);
    const selDate = new Date(attendanceSelectedDate);
    const dateStr = `${selDate.getFullYear()}-${(selDate.getMonth()+1).toString().padStart(2, '0')}-${selDate.getDate().toString().padStart(2, '0')}`;

    try {
      if (data.status === 'Absent') {
        const { error } = await supabase
          .from('staff_attendance')
          .delete()
          .eq('email', data.email)
          .gte('login_time', `${dateStr}T00:00:00`)
          .lte('login_time', `${dateStr}T23:59:59`);
        if (error) throw error;
      } else {
        const inTimeStr = data.in || '09:00';
        const loginTime = `${dateStr}T${inTimeStr}:00+05:30`;
        const logoutTime = data.out ? `${dateStr}T${data.out}:00+05:30` : null;

        const { data: existing } = await supabase
          .from('staff_attendance')
          .select('id')
          .eq('email', data.email)
          .gte('login_time', `${dateStr}T00:00:00`)
          .lte('login_time', `${dateStr}T23:59:59`)
          .limit(1);

        if (existing && existing.length > 0) {
          const { error } = await supabase
            .from('staff_attendance')
            .update({ login_time: loginTime, logout_time: logoutTime })
            .eq('id', existing[0].id);
          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('staff_attendance')
            .insert({ email: data.email, login_time: loginTime, logout_time: logoutTime });
          if (error) throw error;
        }
      }
      const { data: dbAttendance } = await supabase.from('staff_attendance').select('*').order('login_time', { ascending: false });
      if (dbAttendance) setAttendanceList(dbAttendance);
    } catch (err: any) {
      console.error(err);
      alert('Error updating attendance: ' + err.message);
    } finally {
      setLoading(false);
      setEditingAttendance(null);
    }
  };
  const handleExportXLS = (filename: string) => {
    const table = document.getElementById('attendance-table');
    if (!table) return;
    const wb = XLSX.utils.table_to_book(table, { sheet: "Sheet JS" });
    XLSX.writeFile(wb, filename + '.xlsx');
  };
  

  const loadData = async () => {
    setLoading(true);
    try {
      const supabase = getSupabase() as any;
      
      const { data: dbEvents, error: evErr } = await supabase.from('events').select('*').order('sno', { ascending: true });
      if (evErr) throw evErr;
      
      const { data: dbEventReports } = await supabase.from('event_reports').select('*').order('event_date', { ascending: false }).order('created_at', { ascending: false });
      const { data: dbStaff } = await supabase.from('staff_details').select('*').order('sno', { ascending: true });
      const { data: dbStaffUsers } = await supabase.from('staff_users').select('*');
      const { data: dbCollectives } = await supabase.from('community_collectives').select('*').order('sno', { ascending: true });
      const { data: dbCcLogs } = await supabase.from('cc_meetings_log').select('*').order('meeting_date', { ascending: false }).order('created_at', { ascending: false });
      const { data: dbAttendance } = await supabase.from('staff_attendance').select('*').order('login_time', { ascending: false });
      const { data: dbSeaMembers } = await supabase.from('sea_members_list').select('*');
      const { data: dbHolidays } = await supabase.from('holidays').select('*');
      if (dbHolidays) setHolidays(dbHolidays);

      const loadedEvents = dbEvents && dbEvents.length > 0 ? dbEvents.map(mapDbEventToUi) : EVENT_DETAILS;
      setEventsList(loadedEvents);
      if (dbEvents && dbEvents.length > 0) {
        localStorage.setItem('care_portal_events', JSON.stringify(loadedEvents));
      }
      setEventReportsList(dbEventReports || []);
      if (dbEventReports) {
        localStorage.setItem('care_event_reports', JSON.stringify(dbEventReports));
      }
      
      if (dbStaffUsers && dbStaffUsers.length > 0) {
        setStaffUsersList(dbStaffUsers);
      }
      
      if (dbStaff && dbStaff.length > 0) {
        const mappedStaff = dbStaff.map((s: any) => ({
          id: s.id, sno: s.sno, name: s.name, bloodGroup: s.blood_group, qualification: s.qualification, phone: s.phone, designation: s.designation, email: s.email, joiningDate: s.joining_date, workExperience: s.work_experience, plain_password: s.plain_password, assigned_hamlet_codes: s.assigned_hamlet_codes
        }));
        setStaffList(mappedStaff);
        localStorage.setItem('care_portal_staff', JSON.stringify(mappedStaff));
      } else {
        setStaffList(INITIAL_STAFF_DETAILS);
      }

      if (dbCollectives && dbCollectives.length > 0) {
        setCollectivesList(dbCollectives);
        localStorage.setItem('care_portal_collectives', JSON.stringify(dbCollectives));
      }
      if (dbCcLogs && dbCcLogs.length > 0) {
        setCcMeetingsLog(dbCcLogs);
        localStorage.setItem('care_cc_meetings_log', JSON.stringify(dbCcLogs));
      } else {
        setCcMeetingsLog([]);
      }

      if (dbSeaMembers && dbSeaMembers.length > 0) {
        setSeaMembersList(dbSeaMembers);
        localStorage.setItem('care_sea_members', JSON.stringify(dbSeaMembers));
      }
      
      setCollectivesList(dbCollectives && dbCollectives.length > 0 ? dbCollectives : INITIAL_COLLECTIVES);
      setAttendanceList(dbAttendance || []);
      
      if (dbSeaMembers && dbSeaMembers.length > 0) {
        setSeaMembersList(dbSeaMembers);
        localStorage.setItem('care_sea_members', JSON.stringify(dbSeaMembers));
      } else {
        const localSeaMembers = localStorage.getItem('care_sea_members');
        setSeaMembersList(localSeaMembers ? JSON.parse(localSeaMembers) : INITIAL_SEA_MEMBERS);
      }
      
      setIsUsingDb(true);
    } catch (err) {
      console.warn("Failed to load from database, using localStorage fallbacks:", err);
      setIsUsingDb(false);
      
      const localEvents = localStorage.getItem('care_portal_events');
      setEventsList(localEvents ? JSON.parse(localEvents) : EVENT_DETAILS);

      const localEventReports = localStorage.getItem('care_event_reports');
      setEventReportsList(localEventReports ? JSON.parse(localEventReports) : []);
      
      const localStaff = localStorage.getItem('care_portal_staff');
      setStaffList(localStaff ? JSON.parse(localStaff) : INITIAL_STAFF_DETAILS);
      
      const localCollectives = localStorage.getItem('care_portal_collectives');
      setCollectivesList(localCollectives ? JSON.parse(localCollectives) : INITIAL_COLLECTIVES);
      
      const localCcLogs = localStorage.getItem('care_cc_meetings_log');
      setCcMeetingsLog(localCcLogs ? JSON.parse(localCcLogs) : []);
      
      const localAttendance = localStorage.getItem('care_attendance_logs');
      setAttendanceList(localAttendance ? JSON.parse(localAttendance) : []);

      const localSeaMembers = localStorage.getItem('care_sea_members');
      setSeaMembersList(localSeaMembers ? JSON.parse(localSeaMembers) : INITIAL_SEA_MEMBERS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveEvent = async (eventData: any) => {
    const isNew = !eventData.id || eventData.id.startsWith('temp-') || eventData.id.startsWith('event-');
    const finalId = eventData.id || 'event-' + Date.now();
    const preparedData = { ...eventData, id: finalId };
    
    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const dbObj = mapUiEventToDb(preparedData);
        if (isNew) {
          const { error } = await supabase.from('events').insert([dbObj]);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('events').update(dbObj).eq('id', preparedData.id);
          if (error) throw error;
        }
        await loadData();
      } catch (err) {
        console.error("Failed to save event to database:", err);
      }
    } else {
      const updated = isNew 
        ? [...eventsList, preparedData] 
        : eventsList.map(e => e.id === preparedData.id ? preparedData : e);
      setEventsList(updated);
      localStorage.setItem('care_portal_events', JSON.stringify(updated));
    }
    setIsEditEventOpen(false);
  };

  const handleDeleteEvent = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    if (id.startsWith('event-') || id.startsWith('temp-')) {
      const updated = eventsList.filter(event => event.id !== id);
      setEventsList(updated);
      return;
    }

    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const { error } = await supabase.from('events').delete().eq('id', id);
        if (error) throw error;
        await loadData();
      } catch (err) {
        console.error("Failed to delete event:", err);
      }
    } else {
      const updated = eventsList.filter(event => event.id !== id);
      setEventsList(updated);
      localStorage.setItem('care_portal_events', JSON.stringify(updated));
    }
  };

  // CRUD actions for Staff
  const handleSaveStaff = async (staffData: any, password?: string) => {
    const isNew = !staffData.id;
    const finalId = staffData.id || 'staff-' + Date.now();
    const preparedData = { ...staffData, id: finalId };
    
    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const dbObj = {
          sno: preparedData.sno,
          name: preparedData.name,
          blood_group: preparedData.bloodGroup,
          qualification: preparedData.qualification,
          phone: preparedData.phone,
          designation: preparedData.designation,
          email: preparedData.email,
          joining_date: preparedData.joiningDate || null,
          work_experience: preparedData.workExperience,
          plain_password: preparedData.plain_password || null,
          assigned_hamlet_codes: preparedData.assigned_hamlet_codes || null
        };
        if (isNew) {
          if (password) {
            // Create User in Auth using secondary client to not log out Admin
            const { createClient } = await import('@supabase/supabase-js');
            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
            const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key';
            const secClient = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
            const { error: authError } = await secClient.auth.signUp({
              email: preparedData.email,
              password: password,
              options: {
                data: { role: 'staff', name: preparedData.name }
              }
            });
            if (authError) {
              console.error("Auth creation error:", authError);
              if (isNew) {
                alert("Failed to create user login: " + authError.message);
                throw authError;
              } else {
                alert("Note: Failed to add password (user login might already exist). Error: " + authError.message);
              }
            } else {
              // Insert into staff_users
              const { error: staffUserError } = await supabase.from('staff_users').insert([{ email: preparedData.email, name: preparedData.name }]);
              if (staffUserError) {
                  console.error("Failed to insert into staff_users", staffUserError);
                  // Non-blocking but should be noted
              }
            }
          }
          const { error } = await supabase.from('staff_details').insert([dbObj]);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('staff_details').update(dbObj).eq('id', preparedData.id);
          if (error) throw error;
          
          if (password) {
            // Create User in Auth using secondary client to not log out Admin
            const { createClient } = await import('@supabase/supabase-js');
            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
            const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder_key';
            const secClient = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
            const { error: authError } = await secClient.auth.signUp({
              email: preparedData.email,
              password: password,
              options: {
                data: { role: 'staff', name: preparedData.name }
              }
            });
            if (authError) {
              console.error("Auth creation error:", authError);
              alert("Note: Failed to add password (user login might already exist). Error: " + authError.message);
            } else {
              // Insert into staff_users
              const { error: staffUserError } = await supabase.from('staff_users').insert([{ email: preparedData.email, name: preparedData.name }]);
              if (staffUserError) {
                  console.error("Failed to insert into staff_users", staffUserError);
              }
            }
          }
        }
        await loadData();
      } catch (err) {
        console.error("Failed to save staff member:", err);
      }
    } else {
      const updated = isNew 
        ? [...staffList, preparedData] 
        : staffList.map(s => s.id === preparedData.id ? preparedData : s);
      setStaffList(updated);
      localStorage.setItem('care_portal_staff', JSON.stringify(updated));
    }
    setIsEditStaffOpen(false);
  };

  const handleDeleteStaff = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this staff member?")) return;
    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const { error } = await supabase.from('staff_details').delete().eq('id', id);
        if (error) throw error;
        await loadData();
      } catch (err) {
        console.error("Failed to delete staff:", err);
      }
    } else {
      const updated = staffList.filter(s => s.id !== id);
      setStaffList(updated);
      localStorage.setItem('care_portal_staff', JSON.stringify(updated));
    }
  };

  // CRUD actions for Event Reports (Detailed Report)
  const handleSaveEventReport = async (reportData: any) => {
    try {
      const supabase = getSupabase() as any;
      const maleCount = parseInt(reportData.maleCount, 10) || 0;
      const femaleCount = parseInt(reportData.femaleCount, 10) || 0;
      const totalCount = reportData.totalCount !== '' && reportData.totalCount !== undefined
        ? (parseInt(reportData.totalCount, 10) || 0)
        : (maleCount + femaleCount);

      const updatePayload: any = {
        event_id: reportData.event_id,
        event_date: reportData.event_date || null,
        start_time: reportData.start_time || null,
        end_time: reportData.end_time || null,
        place: reportData.villageName || null,
        village: reportData.villageName || null,
        group_name: reportData.groupName || null,
        staff_name: reportData.staffName || null,
        event_type: reportData.eventType || null,
        male_participants: maleCount,
        female_participants: femaleCount,
        achieved_participants: totalCount,
        resource_person: reportData.cleanResourcePerson || null,
      };

      let { error } = await supabase.from('event_reports').update(updatePayload).eq('id', reportData.id);
      if (error && (error.code === 'PGRST204' || error.message?.includes('column') || error.message?.includes('schema cache'))) {
        const fallbackMeta = JSON.stringify({
          group: reportData.groupName || '',
          m: maleCount,
          f: femaleCount,
          staff: reportData.staffName || ''
        });
        const cleanRp = reportData.cleanResourcePerson || '';
        const fallbackPayload: any = {
          event_id: reportData.event_id,
          event_date: reportData.event_date || null,
          start_time: reportData.start_time || null,
          end_time: reportData.end_time || null,
          place: reportData.villageName || null,
          achieved_participants: totalCount,
          resource_person: `${cleanRp}${cleanRp ? ' ' : ''}||META:${fallbackMeta}`,
        };
        if (reportData.staffName && !error.message?.includes('staff_name')) {
          fallbackPayload.staff_name = reportData.staffName;
        }
        const retryRes = await supabase.from('event_reports').update(fallbackPayload).eq('id', reportData.id);
        error = retryRes.error;
      }

      if (error) throw error;
      setIsEditEventReportOpen(false);
      setEditingEventReport(null);
      await loadData();
    } catch (err: any) {
      console.error("Failed to update event report:", err);
      alert("Failed to update event report: " + (err?.message || 'Error occurred'));
    }
  };

  const handleDeleteEventReport = async (report: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this event report?")) return;
    try {
      const supabase = getSupabase() as any;
      const { error } = await supabase.from('event_reports').delete().eq('id', report.id);
      if (error) throw error;

      if (report.event_id) {
        const { data: evData } = await supabase.from('events').select('achieved_programs, achieved_participants').eq('id', report.event_id).single();
        if (evData) {
          await supabase.from('events').update({
            achieved_programs: Math.max(0, (evData.achieved_programs || 0) - 1),
            achieved_participants: Math.max(0, (evData.achieved_participants || 0) - (report.totalCount || report.achieved_participants || 0))
          }).eq('id', report.event_id);
        }
      }
      await loadData();
    } catch (err: any) {
      console.error("Failed to delete event report:", err);
      alert("Failed to delete event report: " + (err?.message || 'Error occurred'));
    }
  };

  // CRUD actions for Collectives
  const handleSaveCollective = async (collData: any) => {
    const isNew = !collData.id;
    const finalId = collData.id || 'cc-' + Date.now();
    const preparedData = { ...collData, id: finalId };
    
    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const dbObj = {
          sno: preparedData.sno,
          name: preparedData.name,
          membership_count: preparedData.membership_count || 0,
          meetings_conducted: preparedData.meetings_conducted || 0,
          participants_count: preparedData.participants_count || 0
        };
        if (isNew) {
          await supabase.from('community_collectives').insert([dbObj]);
        } else {
          await supabase.from('community_collectives').update(dbObj).eq('id', preparedData.id);
        }
        await loadData();
      } catch (err) {
        console.error("Failed to save collective:", err);
      }
    } else {
      const updated = isNew 
        ? [...collectivesList, preparedData] 
        : collectivesList.map(c => c.id === preparedData.id ? preparedData : c);
      setCollectivesList(updated);
      localStorage.setItem('care_portal_collectives', JSON.stringify(updated));
    }
    setIsEditCollectiveOpen(false);
  };

  
  const handleDeleteCcLog = async (id: string, e: any) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this CC meeting log?")) return;
    try {
      const supabase = getSupabase() as any;
      await supabase.from('cc_meetings_log').delete().eq('id', id);
      await loadData();
    } catch (err) {
      console.error("Failed to delete cc log:", err);
    }
  };

  const handleSaveCcLog = async () => {
    try {
      const supabase = getSupabase() as any;
      await supabase.from('cc_meetings_log').update({
        collective_name: editingCcLog.collective_name,
        start_date: editingCcLog.start_date,
        end_date: editingCcLog.end_date,
        village: editingCcLog.village,
        meeting_date: editingCcLog.meeting_date,
        participants_added: editingCcLog.participants_added
      }).eq('id', editingCcLog.id);
      setIsEditCcLogModalOpen(false);
      await loadData();
    } catch(e) {
      console.error(e);
      alert('Error updating CC log');
    }
  };

  const handleDeleteCollective = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this community collective?")) return;
    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        await supabase.from('community_collectives').delete().eq('id', id);
        await loadData();
      } catch (err) {
        console.error("Failed to delete collective:", err);
      }
    } else {
      const updated = collectivesList.filter(c => c.id !== id);
      setCollectivesList(updated);
      localStorage.setItem('care_portal_collectives', JSON.stringify(updated));
    }
  };

  const handleSaveSeaMember = async (memberData: any) => {
    const isNew = !memberData.id;
    const finalId = memberData.id || 'sea-' + Date.now();
    const preparedData = { ...memberData, id: finalId };
    
    const updated = isNew 
      ? [...seaMembersList, preparedData] 
      : seaMembersList.map(m => m.id === preparedData.id ? preparedData : m);
    setSeaMembersList(updated);
    localStorage.setItem('care_sea_members', JSON.stringify(updated));

    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        const dbObj = { id: preparedData.id, name: preparedData.name, details: preparedData.details };
        if (isNew) {
          await supabase.from('sea_members_list').insert([dbObj]);
        } else {
          await supabase.from('sea_members_list').update(dbObj).eq('id', preparedData.id);
        }
        await loadData();
      } catch (err) {
        console.error("Failed to save SEA member:", err);
      }
    }
    
    setIsEditSeaMemberOpen(false);
  };

  const handleDeleteSeaMember = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this SEA member?")) return;
    const updated = seaMembersList.filter(m => m.id !== id);
    setSeaMembersList(updated);
    localStorage.setItem('care_sea_members', JSON.stringify(updated));

    if (isUsingDb) {
      try {
        const supabase = getSupabase() as any;
        await supabase.from('sea_members_list').delete().eq('id', id);
        await loadData();
      } catch (err) {
        console.error("Failed to delete SEA member:", err);
      }
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(15,23,42,0.3)', backdropFilter: 'blur(12px)', padding: '24px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: '1080px', height: '85vh', background: 'white',
          borderRadius: '24px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          animation: 'scaleInModal 200ms ease',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #1B3A5C 0%, #0f3d38 100%)', padding: '22px 28px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 850, letterSpacing: '-0.02em', margin: 0 }}>CARE Project Management Directory</h2>
            <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', marginTop: '4px', margin: 0 }}>
              {isUsingDb ? '⚡ Connected to Supabase Remote Database' : '💾 Running in Local Storage Fallback Mode'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%',
              width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: 'white', transition: 'all 150ms'
            }}
            onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
            onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          >
            <X size={20} />
          </button>
        </div>

        {/* Tab Selection */}
        <div style={{ padding: '16px 28px', borderBottom: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { id: 'staff', label: 'Active Staff', icon: <Users size={16} /> },
            { id: 'attendance', label: 'Staff Attendance', icon: <Clock size={16} /> },
            { id: 'collectives', label: 'Community Collectives (CCs)', icon: <Compass size={16} /> },
            { id: 'sea_members', label: 'SEA Members', icon: <User2 size={16} /> },
            { id: 'events', label: 'Events & Achievements', icon: <Award size={16} /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '10px 16px', borderRadius: '10px',
                background: activeTab === tab.id ? '#1B3A5C' : 'white',
                color: activeTab === tab.id ? 'white' : '#64748b',
                border: '1.5px solid',
                borderColor: activeTab === tab.id ? '#1B3A5C' : '#e2e8f0',
                fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                transition: 'all 150ms'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '28px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '12px' }}>
              <div className="animate-spin" style={{ width: '32px', height: '32px', borderRadius: '50%', border: '3px solid rgba(27,58,92,0.1)', borderTopColor: '#1B3A5C' }} />
              <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Loading records...</span>
            </div>
          ) : (
            <>
              {/* ─── ACTIVE STAFF TAB ─── */}
              {activeTab === 'staff' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: 0 }}>CARE Staff Directory</h3>
                      <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', margin: 0 }}>Manage registrations, designations, and contact info</p>
                    </div>
                    <button
                      onClick={() => { setEditingStaff(null); setIsEditStaffOpen(true); }}
                      style={{
                        background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', border: 'none',
                        borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        boxShadow: '0 4px 12px rgba(42,157,143,0.15)'
                      }}
                    >
                      <PlusCircle size={16} />
                      Add Staff Member
                    </button>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '16px' }}>
                    {staffList.map((s) => (
                      <div
                        key={s.id || s.email}
                        style={{
                          background: 'white', borderRadius: '14px', border: '1px solid #e2e8f0',
                          padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                          display: 'flex', flexDirection: 'column', justifyContent: 'space-between'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                              <h4 style={{ fontSize: '0.94rem', fontWeight: 800, color: '#1e293b', margin: 0 }}>{s.name}</h4>
                              <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{s.designation}</span>
                            </div>
                            <span style={{ fontSize: '0.7rem', background: 'rgba(27,58,92,0.08)', color: '#1B3A5C', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>
                              SNo: {s.sno}
                            </span>
                          </div>
                          <div style={{ borderTop: '1px dashed #f1f5f9', marginTop: '12px', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Qual:</strong> {s.qualification || '—'}</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Phone:</strong> {s.phone || '—'}</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Email:</strong> {s.email}</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Joining Date:</strong> {s.joiningDate || '—'}</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Work Exp:</strong> {s.workExperience || '—'}</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', margin: 0 }}><strong>Blood Group:</strong> {s.bloodGroup || '—'}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #f1f5f9', marginTop: '12px', paddingTop: '10px' }}>
                          <button
                            onClick={() => { setEditingStaff(s); setIsEditStaffOpen(true); }}
                            style={{ background: 'none', border: 'none', color: '#2A9D8F', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Edit size={14} /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteStaff(s.id)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ─── EVENTS & ACHIEVEMENTS TAB ─── */}
              {activeTab === 'events' && (() => {
                const parsedReports = eventReportsList.map(r => parseEventReportRow(r, eventsList));
                const villageOptions = Array.from(new Set(parsedReports.map(r => r.villageName).filter(v => v && v !== '—'))).sort();
                const groupOptions = Array.from(new Set([
                  ...collectivesList.map(c => c.name),
                  'VAZHAM Network',
                  'Project Area Level',
                  ...parsedReports.map(r => r.groupName).filter(g => g && g !== '—')
                ])).sort();
                const eventTypeOptions = Array.from(new Set([
                  ...eventsList.map(e => e.activity),
                  ...parsedReports.map(r => r.eventType).filter(t => t && t !== '—')
                ])).sort();
                const staffOptions = Array.from(new Set([
                  ...staffList.map(s => s.name),
                  ...parsedReports.map(r => r.staffName).filter(s => s && s !== '—')
                ])).sort();

                const filteredEventReports = parsedReports.filter(r => {
                  if (appliedEvFilters.fromDate) {
                    if (!r.event_date) return false;
                    const d = new Date(r.event_date);
                    const from = new Date(appliedEvFilters.fromDate);
                    from.setHours(0, 0, 0, 0);
                    if (isNaN(d.getTime()) || d < from) return false;
                  }
                  if (appliedEvFilters.toDate) {
                    if (!r.event_date) return false;
                    const d = new Date(r.event_date);
                    const to = new Date(appliedEvFilters.toDate);
                    to.setHours(23, 59, 59, 999);
                    if (isNaN(d.getTime()) || d > to) return false;
                  }
                  if (appliedEvFilters.month !== 'all') {
                    if (!r.event_date) return false;
                    const d = new Date(r.event_date);
                    if (isNaN(d.getTime()) || String(d.getMonth() + 1) !== appliedEvFilters.month) return false;
                  }
                  if (appliedEvFilters.village !== 'all' && r.villageName.toLowerCase() !== appliedEvFilters.village.toLowerCase()) return false;
                  if (appliedEvFilters.group !== 'all' && r.groupName.toLowerCase() !== appliedEvFilters.group.toLowerCase()) return false;
                  if (appliedEvFilters.eventType !== 'all' && r.eventType.toLowerCase() !== appliedEvFilters.eventType.toLowerCase()) return false;
                  if (appliedEvFilters.staff !== 'all' && r.staffName.toLowerCase() !== appliedEvFilters.staff.toLowerCase()) return false;
                  return true;
                });

                const handleSearchEvents = async () => {
                  setAppliedEvFilters({
                    fromDate: evReportFromDate,
                    toDate: evReportToDate,
                    village: evReportVillage,
                    group: evReportGroup,
                    eventType: evReportType,
                    staff: evReportStaff,
                    month: evReportMonth
                  });
                  try {
                    const supabase = getSupabase() as any;
                    const { data: freshReports } = await supabase
                      .from('event_reports')
                      .select('*')
                      .order('event_date', { ascending: false })
                      .order('created_at', { ascending: false });
                    if (freshReports) setEventReportsList(freshReports);
                  } catch (err) {
                    console.warn("Refresh event_reports skipped:", err);
                  }
                };

                const handleResetEventFilters = () => {
                  setEvReportFromDate('');
                  setEvReportToDate('');
                  setEvReportVillage('all');
                  setEvReportGroup('all');
                  setEvReportType('all');
                  setEvReportStaff('all');
                  setEvReportMonth('all');
                  setAppliedEvFilters({
                    fromDate: '',
                    toDate: '',
                    village: 'all',
                    group: 'all',
                    eventType: 'all',
                    staff: 'all',
                    month: 'all'
                  });
                };

                const exportDetailedEventsXls = () => {
                  const rows = filteredEventReports.map((r, idx) => ({
                    'S.No': idx + 1,
                    'Date': formatDateDashes(r.event_date),
                    'Time': r.start_time || r.end_time ? `${formatTime12Hr(r.start_time)} to ${formatTime12Hr(r.end_time)}` : '—',
                    'Village Name': r.villageName,
                    'Group Name': r.groupName,
                    'Staff Name': r.staffName,
                    'Event Type': r.eventType,
                    'Male': r.maleCount,
                    'Female': r.femaleCount,
                    'Total Participants': `M:${r.maleCount}, F:${r.femaleCount}, T:${r.totalCount}`,
                  }));
                  const ws = XLSX.utils.json_to_sheet(rows);
                  const wb = XLSX.utils.book_new();
                  XLSX.utils.book_append_sheet(wb, ws, 'Event Report');
                  XLSX.writeFile(wb, 'Events_and_Achievements_Report.xlsx');
                };

                return (
                <div>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', flexWrap: 'wrap' }}>
                    <button onClick={() => setEventSubTab('detailed_report')} style={{ padding: '8px 16px', background: eventSubTab === 'detailed_report' ? '#1B3A5C' : '#f1f5f9', border: 'none', borderRadius: '8px', color: eventSubTab === 'detailed_report' ? 'white' : '#475569', fontWeight: 700, cursor: 'pointer' }}>Detailed Event Report</button>
                    <button onClick={() => setEventSubTab('summary')} style={{ padding: '8px 16px', background: eventSubTab === 'summary' ? '#1B3A5C' : '#f1f5f9', border: 'none', borderRadius: '8px', color: eventSubTab === 'summary' ? 'white' : '#475569', fontWeight: 700, cursor: 'pointer' }}>Target Summary</button>
                    <button onClick={() => setEventSubTab('staff_wise')} style={{ padding: '8px 16px', background: eventSubTab === 'staff_wise' ? '#1B3A5C' : '#f1f5f9', border: 'none', borderRadius: '8px', color: eventSubTab === 'staff_wise' ? 'white' : '#475569', fontWeight: 700, cursor: 'pointer' }}>Staff-wise Summary</button>
                  </div>

                  {eventSubTab === 'detailed_report' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: 0 }}>Events & Achievements Detailed Report</h3>
                        <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', margin: 0 }}>Serial-number-wise event & achievement log with filters and image gallery</p>
                      </div>
                      <button
                        onClick={exportDetailedEventsXls}
                        style={{ padding: '8px 16px', background: '#38bdf8', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <Download size={14} /> EXPORT AS XLS
                      </button>
                    </div>

                    {/* Filter Grid matching Sample Event Report */}
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>From Date:</label>
                          <input type="date" value={evReportFromDate} onChange={e => setEvReportFromDate(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>To Date:</label>
                          <input type="date" value={evReportToDate} onChange={e => setEvReportToDate(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Filter By Village</label>
                          <select value={evReportVillage} onChange={e => setEvReportVillage(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }}>
                            <option value="all">Village (All)</option>
                            {villageOptions.map(v => <option key={v} value={v}>{v}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Filter By Group</label>
                          <select value={evReportGroup} onChange={e => setEvReportGroup(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }}>
                            <option value="all">Group (All)</option>
                            {groupOptions.map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Filter By Event Type</label>
                          <select value={evReportType} onChange={e => setEvReportType(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }}>
                            <option value="all">Type (All)</option>
                            {eventTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Filter By Staff</label>
                          <select value={evReportStaff} onChange={e => setEvReportStaff(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }}>
                            <option value="all">Staff (All)</option>
                            {staffOptions.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>Filter By Month</label>
                          <select value={evReportMonth} onChange={e => setEvReportMonth(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.85rem' }}>
                            <option value="all">All Months</option>
                            {Array.from({ length: 12 }).map((_, i) => (
                              <option key={i + 1} value={String(i + 1)}>{new Date(2000, i).toLocaleString('en', { month: 'long' })}</option>
                            ))}
                          </select>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            type="button"
                            onClick={handleSearchEvents}
                            style={{ padding: '9px 20px', background: '#f59e0b', color: '#0f172a', border: 'none', borderRadius: '6px', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 6px rgba(245,158,11,0.3)' }}
                          >
                            SEARCH
                          </button>
                          <button
                            type="button"
                            onClick={handleResetEventFilters}
                            style={{ padding: '9px 14px', background: 'white', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Detailed Event Report Table */}
                    <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '12px', background: 'white' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                        <thead>
                          <tr style={{ background: '#e5e7eb', borderBottom: '1px solid #cbd5e1' }}>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>S.No</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Date &amp; Time</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Village Name</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Group Name</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Staff Name</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Event Type</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800 }}>Total Participants</th>
                            <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 800, textAlign: 'center' }}>Manage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredEventReports.length === 0 ? (
                            <tr>
                              <td colSpan={8} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>
                                No event reports found matching the selected filters.
                              </td>
                            </tr>
                          ) : filteredEventReports.map((r, idx) => (
                            <tr key={r.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }} onMouseOver={el => (el.currentTarget.style.background = '#f8fafc')} onMouseOut={el => (el.currentTarget.style.background = 'none')}>
                              <td style={{ padding: '12px 14px', fontWeight: 700, color: '#1B3A5C', verticalAlign: 'top' }}>{idx + 1}</td>
                              <td style={{ padding: '12px 14px', color: '#334155', whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                                <div style={{ fontWeight: 600 }}>{formatDateDashes(r.event_date)}</div>
                                <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                                  {r.start_time || r.end_time ? `${formatTime12Hr(r.start_time)} to ${formatTime12Hr(r.end_time)}` : '—'}
                                </div>
                              </td>
                              <td style={{ padding: '12px 14px', color: '#334155', verticalAlign: 'top' }}>{r.villageName}</td>
                              <td style={{ padding: '12px 14px', color: '#334155', verticalAlign: 'top' }}>{r.groupName}</td>
                              <td style={{ padding: '12px 14px', color: '#334155', verticalAlign: 'top' }}>{r.staffName}</td>
                              <td style={{ padding: '12px 14px', color: '#334155', maxWidth: '240px', verticalAlign: 'top' }}>{r.eventType}</td>
                              <td style={{ padding: '12px 14px', fontWeight: 700, color: '#1B3A5C', whiteSpace: 'nowrap', verticalAlign: 'top' }}>
                                M:{r.maleCount}, F:{r.femaleCount}, T:{r.totalCount}
                              </td>
                              <td style={{ padding: '12px 14px', textAlign: 'center', verticalAlign: 'top' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                                  <button
                                    onClick={() => { setEditingEventReport({ ...r }); setIsEditEventReportOpen(true); }}
                                    style={{ background: '#16a34a', color: 'white', border: 'none', borderRadius: '4px', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                    title="Edit Event Report"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={() => setViewingEventReport(r)}
                                    style={{ background: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                    title="View Details & Images"
                                  >
                                    <Eye size={14} />
                                  </button>
                                  <button
                                    onClick={(ev) => handleDeleteEventReport(r, ev)}
                                    style={{ background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', width: '28px', height: '28px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                    title="Delete Event Report"
                                  >
                                    <X size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  )}

                  {eventSubTab === 'summary' && (
                  <div>
                  <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', alignItems: 'center', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px' }}>
                    <label style={{ fontWeight: 600, color: '#475569', fontSize: '0.9rem' }}>Date Filter:</label>
                    <input type="date" value={eventStartDate} onChange={e => setEventStartDate(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                    <span style={{ color: '#94a3b8' }}>to</span>
                    <input type="date" value={eventEndDate} onChange={e => setEventEndDate(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: 0 }}>Project Events & Target Achievements</h3>
                      <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', margin: 0 }}>Click any row to open the detailed page & download reports</p>
                    </div>
                    <button
                      onClick={() => { setEditingEvent(null); setIsEditEventOpen(true); }}
                      style={{
                        background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', border: 'none',
                        borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px',
                        boxShadow: '0 4px 12px rgba(42,157,143,0.15)'
                      }}
                    >
                      <PlusCircle size={16} />
                      Add Event
                    </button>
                  </div>
                  
                  <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800 }}>Sl. No</th>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800 }}>Programme / Activity</th>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800, textAlign: 'center' }}>Plan</th>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800, textAlign: 'center' }}>Achieved</th>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800, textAlign: 'center' }}>Achievement Percentage</th>
                          <th style={{ padding: '14px 16px', color: '#475569', fontWeight: 800, textAlign: 'right' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {eventsList.filter(e => {
                          if (eventStartDate && new Date(e.created_at) < new Date(eventStartDate)) return false;
                          if (eventEndDate && new Date(e.created_at) > new Date(eventEndDate)) return false;
                          return true;
                        }).map((e) => (
                          <tr
                            key={e.id}
                            onClick={() => setDetailedEvent(e)}
                            style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'all 120ms' }}
                            onMouseOver={el => (el.currentTarget.style.background = '#f8fafc')}
                            onMouseOut={el => (el.currentTarget.style.background = 'none')}
                          >
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: '#1B3A5C' }}>{e.sno}</td>
                            <td style={{ padding: '14px 16px', fontWeight: 600, color: '#334155', maxWidth: '280px' }}>{e.activity}</td>
                            <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#64748b' }}>
                              {e.plannedPrograms}
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#2A9D8F' }}>
                              {e.achievedPrograms}
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'center', fontWeight: 700, color: '#3b82f6' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <div style={{ width: '60px', height: '6px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${Math.min(e.plannedPrograms ? Math.round((e.achievedPrograms / e.plannedPrograms) * 100) : 0, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #3b82f6, #60a5fa)', borderRadius: '4px' }} />
                                </div>
                                <span>{e.plannedPrograms ? Math.round((e.achievedPrograms / e.plannedPrograms) * 100) : 0}%</span>
                              </div>
                            </td>
                            <td style={{ padding: '14px 16px', textAlign: 'right' }} onClick={event => event.stopPropagation()}>
                              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                <button
                                  onClick={() => { setEditingEvent(e); setIsEditEventOpen(true); }}
                                  style={{ background: 'none', border: 'none', color: '#2A9D8F', cursor: 'pointer', padding: '4px' }}
                                  title="Edit"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={(ev) => handleDeleteEvent(e.id, ev)}
                                  style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                                  title="Delete"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  </div>
                  )}

                  {/* ─── STAFF-WISE EVENT SUB-TAB ─── */}
                  {eventSubTab === 'staff_wise' && (
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 16px' }}>Staff-wise Event Summary</h3>
                    <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0 0 20px' }}>Events grouped by responsible staff member / resource person</p>

                    {(() => {
                      const staffMap: Record<string, any[]> = {};
                      eventsList.forEach((ev: any) => {
                        const rp = ev.resource_person || 'Unassigned';
                        if (!staffMap[rp]) staffMap[rp] = [];
                        staffMap[rp].push(ev);
                      });
                      const staffNames = Object.keys(staffMap).sort();

                      if (staffNames.length === 0) {
                        return <p style={{ color: '#94a3b8', textAlign: 'center', padding: '40px 0' }}>No events found.</p>;
                      }

                      return staffNames.map(staffName => {
                        const events = staffMap[staffName];
                        const totalPlanned = events.reduce((s: number, e: any) => s + (e.plannedPrograms || 0), 0);
                        const totalAchieved = events.reduce((s: number, e: any) => s + (e.achievedPrograms || 0), 0);
                        const overallPct = totalPlanned > 0 ? Math.round((totalAchieved / totalPlanned) * 100) : 0;

                        return (
                          <div key={staffName} style={{ marginBottom: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                            <div style={{ background: 'linear-gradient(135deg, #1B3A5C, #2A9D8F)', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <User2 size={18} color="white" />
                                </div>
                                <div>
                                  <h4 style={{ margin: 0, color: 'white', fontSize: '0.95rem', fontWeight: 800 }}>{staffName}</h4>
                                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.72rem' }}>{events.length} event{events.length !== 1 ? 's' : ''} assigned</span>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ textAlign: 'right' }}>
                                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', display: 'block' }}>Overall Achievement</span>
                                  <span style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>{overallPct}%</span>
                                </div>
                                <div style={{ width: '60px', height: '6px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ width: `${Math.min(overallPct, 100)}%`, height: '100%', background: 'white', borderRadius: '4px' }} />
                                </div>
                              </div>
                            </div>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                              <thead>
                                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                                  <th style={{ padding: '10px 16px', textAlign: 'left', color: '#475569', fontWeight: 700 }}>Sl. No</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'left', color: '#475569', fontWeight: 700 }}>Programme / Activity</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Plan</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Achieved</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Achievement %</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Date</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Place</th>
                                  <th style={{ padding: '10px 16px', textAlign: 'center', color: '#475569', fontWeight: 700 }}>Actions</th>
                                </tr>
                              </thead>
                              <tbody>
                                {events.map((ev: any) => {
                                  const pct = ev.plannedPrograms ? Math.round((ev.achievedPrograms / ev.plannedPrograms) * 100) : 0;
                                  return (
                                    <tr key={ev.id} style={{ borderBottom: '1px solid #f1f5f9' }} onMouseOver={el => (el.currentTarget.style.background = '#f8fafc')} onMouseOut={el => (el.currentTarget.style.background = 'none')}>
                                      <td style={{ padding: '10px 16px', fontWeight: 700, color: '#1B3A5C' }}>{ev.sno}</td>
                                      <td style={{ padding: '10px 16px', fontWeight: 600, color: '#334155', maxWidth: '250px' }}>{ev.activity}</td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 700, color: '#64748b' }}>{ev.plannedPrograms}</td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 700, color: '#2A9D8F' }}>{ev.achievedPrograms}</td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                          <div style={{ width: '50px', height: '5px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${Math.min(pct, 100)}%`, height: '100%', background: pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444', borderRadius: '4px' }} />
                                          </div>
                                          <span style={{ fontWeight: 700, color: pct >= 80 ? '#16a34a' : pct >= 50 ? '#d97706' : '#dc2626', fontSize: '0.78rem' }}>{pct}%</span>
                                        </div>
                                      </td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center', color: '#64748b', fontSize: '0.78rem' }}>{ev.event_date ? formatDateDashes(ev.event_date) : '—'}</td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center', color: '#64748b', fontSize: '0.78rem' }}>{ev.place || '—'}</td>
                                      <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                                          <button onClick={() => { setEditingEvent(ev); setIsEditEventOpen(true); }} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', padding: '4px' }} title="Edit"><Edit size={14} /></button>
                                          <button onClick={(e) => handleDeleteEvent(ev.id, e)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }} title="Delete"><Trash2 size={14} /></button>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                                <tr style={{ background: '#f1f5f9', fontWeight: 800 }}>
                                  <td style={{ padding: '10px 16px' }} colSpan={2}>Total</td>
                                  <td style={{ padding: '10px 16px', textAlign: 'center', color: '#475569' }}>{totalPlanned}</td>
                                  <td style={{ padding: '10px 16px', textAlign: 'center', color: '#2A9D8F' }}>{totalAchieved}</td>
                                  <td style={{ padding: '10px 16px', textAlign: 'center', fontWeight: 800, color: '#3b82f6' }}>{overallPct}%</td>
                                  <td colSpan={3}></td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        );
                      });
                    })()}
                  </div>
                  )}

                </div>
                );
              })()}

              {/* ─── COMMUNITY COLLECTIVES TAB (CC Meeting Model) ─── */}
              {activeTab === 'collectives' && (() => {
                const groupDropdownOptions = Array.from(new Set([
                  ...collectivesList.map(c => c.name),
                  ...ccMeetingsLog.map(l => l.collective_name).filter(Boolean)
                ])).sort();

                const handleLoadCcReport = async () => {
                  setAppliedCcFilters({
                    group: ccGroupFilter,
                    fromDate: ccFromDate,
                    toDate: ccToDate
                  });
                  try {
                    const supabase = getSupabase() as any;
                    const { data: freshLogs } = await supabase
                      .from('cc_meetings_log')
                      .select('*')
                      .order('meeting_date', { ascending: false })
                      .order('created_at', { ascending: false });
                    if (freshLogs) setCcMeetingsLog(freshLogs);
                  } catch (err) {
                    console.warn("Refresh cc_meetings_log skipped:", err);
                  }
                };

                return (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => setCcSubTab('meetings')} style={{ padding: '8px 16px', background: ccSubTab === 'meetings' ? '#1B3A5C' : '#f1f5f9', border: 'none', borderRadius: '8px', color: ccSubTab === 'meetings' ? 'white' : '#475569', fontWeight: 700, cursor: 'pointer' }}>CC Meeting Report</button>
                      <button onClick={() => setCcSubTab('groups')} style={{ padding: '8px 16px', background: ccSubTab === 'groups' ? '#1B3A5C' : '#f1f5f9', border: 'none', borderRadius: '8px', color: ccSubTab === 'groups' ? 'white' : '#475569', fontWeight: 700, cursor: 'pointer' }}>Manage CC Groups ({collectivesList.length})</button>
                    </div>
                    {ccSubTab === 'meetings' && (
                      <button onClick={() => handleExportXLS('CC_Meeting_Logs')} style={{ padding: '8px 16px', background: '#38bdf8', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Download size={14} /> EXPORT AS XLS
                      </button>
                    )}
                    {ccSubTab === 'groups' && (
                      <button
                        onClick={() => { setEditingCollective(null); setIsEditCollectiveOpen(true); }}
                        style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                      >
                        <PlusCircle size={16} /> Add CC Group
                      </button>
                    )}
                  </div>

                  {ccSubTab === 'meetings' && (
                  <>
                    {/* Filter Bar matching CC Meeting Model */}
                    <div style={{ marginBottom: '20px', display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                      <div style={{ minWidth: '220px', flex: '1.2 1 220px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Group</label>
                        <select
                          value={ccGroupFilter}
                          onChange={e => setCcGroupFilter(e.target.value)}
                          style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.88rem', color: '#1e293b' }}
                        >
                          <option value="all">All Groups</option>
                          {groupDropdownOptions.map(g => (
                            <option key={g} value={g}>{g}</option>
                          ))}
                        </select>
                      </div>
                      <div style={{ minWidth: '160px', flex: '1 1 160px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>From Date</label>
                        <input type="date" value={ccFromDate} onChange={e => setCcFromDate(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.88rem', color: '#1e293b' }} />
                      </div>
                      <div style={{ minWidth: '160px', flex: '1 1 160px' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>To Date</label>
                        <input type="date" value={ccToDate} onChange={e => setCcToDate(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.88rem', color: '#1e293b' }} />
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={handleLoadCcReport}
                          style={{ padding: '9px 18px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer', boxShadow: '0 2px 6px rgba(37,99,235,0.25)', whiteSpace: 'nowrap' }}
                        >
                          LOAD REPORT
                        </button>
                        {(ccGroupFilter !== 'all' || ccFromDate || ccToDate) && (
                          <button
                            type="button"
                            onClick={() => {
                              setCcGroupFilter('all');
                              setCcFromDate('');
                              setCcToDate('');
                              setAppliedCcFilters({ group: 'all', fromDate: '', toDate: '' });
                            }}
                            style={{ padding: '9px 14px', background: 'white', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '6px', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ background: 'white', border: '1px solid #d1d5db', overflow: 'hidden' }}>
                      <div style={{ overflowX: 'auto' }}>
                        <table id="cc-meetings-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.86rem' }}>
                          <thead>
                            <tr style={{ background: '#ffffff', borderBottom: '1px solid #d1d5db' }}>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>S.No</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>Group Name</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>Date of Meeting</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>Start Time</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>End Time</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>No of Participants</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700, borderRight: '1px solid #e5e7eb' }}>Total Members</th>
                              <th style={{ padding: '12px 14px', color: '#1e293b', fontWeight: 700 }}>Manage</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredCcMeetings.length === 0 ? (
                              <tr><td colSpan={8} style={{ padding: '28px', textAlign: 'center', color: '#64748b', fontWeight: 600 }}>No CC meetings logged yet.</td></tr>
                            ) : filteredCcMeetings.map((log, i) => {
                              const matchedCollective = collectivesList.find(
                                c => c.id === log.collective_id || (c.name || '').toLowerCase() === (log.collective_name || '').toLowerCase()
                              );
                              const totalMembers = matchedCollective?.membership_count ?? log.total_members ?? '—';
                              return (
                              <tr key={log.id || i} style={{ borderBottom: '1px solid #e5e7eb', background: '#ffffff' }} onMouseOver={el => (el.currentTarget.style.background = '#f8fafc')} onMouseOut={el => (el.currentTarget.style.background = '#ffffff')}>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb' }}>{i + 1}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb', textAlign: 'center' }}>{log.collective_name || log.village || '—'}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb', whiteSpace: 'nowrap' }}>{formatDateDashes(log.meeting_date)}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb', whiteSpace: 'nowrap' }}>{formatTime12Hr(log.start_date)}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb', whiteSpace: 'nowrap' }}>{formatTime12Hr(log.end_date)}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb' }}>{log.participants_added ?? 0}</td>
                                <td style={{ padding: '12px 14px', color: '#475569', borderRight: '1px solid #e5e7eb' }}>{totalMembers}</td>
                                <td style={{ padding: '12px 14px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'center', gap: '6px' }}>
                                    <button
                                      onClick={() => { setEditingCcLog({ ...log }); setIsEditCcLogModalOpen(true); }}
                                      style={{ background: '#16a34a', color: 'white', border: 'none', borderRadius: '4px', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                      title="Edit CC Meeting"
                                    >
                                      <Edit size={15} />
                                    </button>
                                    <button
                                      onClick={() => setViewingCcLog({ ...log, totalMembers })}
                                      style={{ background: '#f59e0b', color: '#0f172a', border: 'none', borderRadius: '4px', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                      title="View Details & Images"
                                    >
                                      <Eye size={15} />
                                    </button>
                                    <button
                                      onClick={(e) => handleDeleteCcLog(log.id, e)}
                                      style={{ background: '#dc2626', color: 'white', border: 'none', borderRadius: '4px', width: '30px', height: '30px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                      title="Delete CC Meeting"
                                    >
                                      <X size={15} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </>
                  )}

                  {ccSubTab === 'groups' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                      {collectivesList.map(c => (
                        <div key={c.id} style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                              <span style={{ fontSize: '0.72rem', background: '#e2e8f0', color: '#334155', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>#{c.sno}</span>
                            </div>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 10px' }}>{c.name}</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '0.78rem', color: '#475569' }}>
                              <div><strong>Members:</strong> {c.membership_count || 0}</div>
                              <div><strong>Meetings:</strong> {c.meetings_conducted || 0}</div>
                              <div><strong>Participants:</strong> {c.participants_count || 0}</div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', borderTop: '1px solid #f1f5f9', marginTop: '12px', paddingTop: '10px' }}>
                            <button onClick={() => { setEditingCollective(c); setIsEditCollectiveOpen(true); }} style={{ background: 'none', border: 'none', color: '#2A9D8F', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Edit size={13} /> Edit
                            </button>
                            <button onClick={() => handleDeleteCollective(c.id)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Trash2 size={13} /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                );
              })()}

              {/* ─── STAFF ATTENDANCE LOG TAB ─── */}
              {activeTab === 'attendance' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', marginBottom: '16px' }}>
                    {[
                      { id: 'date_wise', label: 'DATE WISE REPORT' },
                      { id: 'monthly', label: 'MONTHLY REPORT' },
                      { id: 'staff_wise', label: 'STAFF WISE REPORT' },
                      { id: 'holidays', label: 'HOLIDAYS' }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setAttendanceSubTab(tab.id as any)}
                        style={{
                          padding: '12px 24px',
                          background: attendanceSubTab === tab.id ? '#e2e8f0' : 'none',
                          border: '1px solid',
                          borderColor: attendanceSubTab === tab.id ? '#cbd5e1' : 'transparent',
                          borderBottom: 'none',
                          borderTopLeftRadius: '8px',
                          borderTopRightRadius: '8px',
                          color: attendanceSubTab === tab.id ? '#1B3A5C' : '#64748b',
                          fontWeight: attendanceSubTab === tab.id ? 800 : 600,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                        }}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {attendanceSubTab === 'monthly' && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 20px 10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Month:</label>
                            <div style={{ display: 'flex', border: '1px solid #cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
                              <select value={attendanceMonth} onChange={e => setAttendanceMonth(e.target.value)} style={{ padding: '8px 10px', border: 'none', fontSize: '0.9rem', outline: 'none', background: 'white' }}>
                                {Array.from({length: 12}).map((_, i) => <option key={i} value={i}>{new Date(0, i).toLocaleString('en', {month:'long'})}</option>)}
                              </select>
                              <span style={{ display: 'flex', alignItems: 'center', padding: '0 6px', background: 'white', borderLeft: '1px solid #cbd5e1' }}></span>
                              <select value={attendanceYear} onChange={e => setAttendanceYear(e.target.value)} style={{ padding: '8px 10px', border: 'none', fontSize: '0.9rem', outline: 'none', background: 'white' }}>
                                {[2023, 2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '22px' }}>
                            <button style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(37,99,235,0.2)' }}>SUBMIT</button>
                            <button onClick={() => window.print()} style={{ padding: '8px 16px', background: '#f97316', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(249,115,22,0.2)' }}>PRINT</button>
                            <button onClick={() => handleExportXLS(`Monthly_Attendance_${attendanceMonth}_${attendanceYear}`)} style={{ padding: '8px 16px', background: '#38bdf8', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(56,189,248,0.2)' }}>EXPORT AS XLS</button>
                          </div>
                        </div>
                        
                      </div>

                      {(() => {
                        const m = parseInt(attendanceMonth);
                        const y = parseInt(attendanceYear);
                        const daysInMonth = new Date(y, m + 1, 0).getDate();
                        const days = Array.from({length: daysInMonth}, (_, i) => i + 1);

                        // Pre-process attendance data
                        const staffMap = new Map();
                        attendanceStaffList.forEach(s => staffMap.set((s.email || s.name || '').toLowerCase(), { sno: s.sno, name: s.name, email: s.email, logs: {} }));

                        activeAttendanceList.forEach(log => {
                          if (!log.email && !log.staff_name) return;
                          
                          const logEmail = (log.email || '').toLowerCase();
                          const logNamePrefix = logEmail.split('@')[0];
                          
                          let keyFound = null;
                          if (logEmail && staffMap.has(logEmail)) {
                            keyFound = logEmail;
                          } else {
                            const sName = (log.staff_name || '').toLowerCase();
                            const entry = Array.from(staffMap.entries()).find(([k, v]) => {
                              const vEmail = (v.email || '').toLowerCase();
                              if (logEmail && vEmail === logEmail) return true;
                              const vName = (v.name || '').toLowerCase();
                              if (logNamePrefix && vName && vName.includes(logNamePrefix)) return true;
                              if (sName && vName && (vName === sName || vName.includes(sName) || sName.includes(vName))) return true;
                              return false;
                            });
                            if (entry) keyFound = entry[0];
                          }
                          
                          if (keyFound && staffMap.has(keyFound)) {
                            const date = new Date(log.login_time || log.loginTime);
                            if (date.getMonth() === m && date.getFullYear() === y) {
                              const d = date.getDate();
                              staffMap.get(keyFound).logs[d] = true;
                            }
                          }
                        });

                        const tableStaff = Array.from(staffMap.values()).filter((s: any) => s.name.toUpperCase().trim() !== 'REGIN MARY').sort((a, b) => a.sno - b.sno);

                        return (
                          <div style={{ overflowX: 'auto', border: '1px solid #94a3b8', background: 'white' }}>
                            <table id="attendance-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.8rem', minWidth: '900px' }}>
                              <thead>
                                <tr>
                                  <th colSpan={daysInMonth + 2} style={{ padding: '10px', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid #94a3b8', color: '#1e293b' }}>
                                    Staff Attendance - {new Date(y, m).toLocaleString('en', {month:'short'})} {y}
                                  </th>
                                </tr>
                                <tr style={{ borderBottom: '1px solid #94a3b8' }}>
                                  <th style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', width: '40px' }}>S.No</th>
                                  <th style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', textAlign: 'left', minWidth: '160px' }}>Staff Name</th>
                                  {days.map(d => (
                                    <th key={d} style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', width: '28px' }}>{d}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {tableStaff.map((s, idx) => (
                                  <tr key={idx} style={{ borderBottom: '1px solid #94a3b8' }}>
                                    <td style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', color: '#334155' }}>{idx + 1}</td>
                                    <td style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', textAlign: 'left', color: '#64748b' }}>{s.name}</td>
                                    {days.map(d => {
                                      const currentDateStr = `${y}-${(m+1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
                                      const holiday = holidays.find(h => h.holiday_date === currentDateStr);
                                      const isHoliday = !!holiday;
                                      const isSunday = new Date(y, m, d).getDay() === 0;
                                      const isPresent = s.logs[d];
                                      let cellText = isHoliday ? 'H' : isSunday ? 'S' : (isPresent ? 'X' : 'A');
                                      let color = isHoliday ? '#3b82f6' : isSunday ? '#eab308' : (isPresent ? '#22c55e' : '#ef4444');
                                      let bgColor = isHoliday ? '#eff6ff' : 'transparent';
                                      return (
                                        <td key={d} style={{ padding: '8px 4px', borderRight: '1px solid #94a3b8', fontWeight: 800, color: color, background: bgColor }} title={isHoliday ? holiday.description : ''}>
                                          {cellText}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {(() => {
                    return (
                      <>
                  {attendanceSubTab === 'date_wise' && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 20px 10px' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Date:</label>
                          <input 
                            type="date" 
                            value={attendanceSelectedDate} 
                            onChange={e => setAttendanceSelectedDate(e.target.value)} 
                            style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem', outline: 'none' }} 
                          />
                        </div>
                        <div style={{ display: 'flex', gap: '8px', marginTop: '22px' }}>
                          <button style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(37,99,235,0.2)' }}>SUBMIT</button>
                          <button onClick={() => window.print()} style={{ padding: '8px 16px', background: '#f97316', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(249,115,22,0.2)' }}>PRINT</button>
                          <button onClick={() => handleExportXLS(`Date_Wise_Attendance_${attendanceSelectedDate}`)} style={{ padding: '8px 16px', background: '#38bdf8', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(56,189,248,0.2)' }}>EXPORT AS XLS</button>
                        </div>
                      </div>

                      {(() => {
                        const selDate = new Date(attendanceSelectedDate);
                        const staffMap = new Map();
                        attendanceStaffList.forEach(s => staffMap.set((s.email || s.name || '').toLowerCase(), { sno: s.sno, name: s.name, email: s.email, in: null, out: null }));

                        activeAttendanceList.forEach(log => {
                          if (!log.email && !log.staff_name) return;
                          
                          const logEmail = (log.email || '').toLowerCase();
                          const logNamePrefix = logEmail.split('@')[0];
                          
                          let keyFound = null;
                          if (logEmail && staffMap.has(logEmail)) {
                            keyFound = logEmail;
                          } else {
                            const sName = (log.staff_name || '').toLowerCase();
                            const entry = Array.from(staffMap.entries()).find(([k, v]) => {
                              const vEmail = (v.email || '').toLowerCase();
                              if (logEmail && vEmail === logEmail) return true;
                              const vName = (v.name || '').toLowerCase();
                              if (logNamePrefix && vName && vName.includes(logNamePrefix)) return true;
                              if (sName && vName && (vName === sName || vName.includes(sName) || sName.includes(vName))) return true;
                              return false;
                            });
                            if (entry) keyFound = entry[0];
                          }
                          
                          if (keyFound && staffMap.has(keyFound)) {
                            const date = new Date(log.login_time || log.loginTime);
                            if (date.toDateString() === selDate.toDateString()) {
                              staffMap.get(keyFound).in = new Date(log.login_time || log.loginTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                              if (log.logout_time || log.logoutTime) {
                                staffMap.get(keyFound).out = new Date(log.logout_time || log.logoutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                              }
                            }
                          }
                        });

                        const tableStaff = Array.from(staffMap.values()).filter((s: any) => s.name.toUpperCase().trim() !== 'REGIN MARY').sort((a, b) => a.sno - b.sno);
                        const formattedDateStr = selDate.toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric'});

                        return (
                          <div style={{ overflowX: 'auto', border: '1px solid #94a3b8', background: 'white' }}>
                            <table id="attendance-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.9rem' }}>
                              <thead>
                                <tr>
                                  <th colSpan={5} style={{ padding: '10px', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid #94a3b8', color: '#1e293b' }}>
                                    Staff Attendance - {formattedDateStr}
                                  </th>
                                </tr>
                                <tr style={{ borderBottom: '1px solid #94a3b8', background: '#f8fafc' }}>
                                  <th style={{ padding: '10px', borderRight: '1px solid #94a3b8', width: '60px' }}>S.No</th>
                                  <th style={{ padding: '10px', borderRight: '1px solid #94a3b8', textAlign: 'left' }}>Staff Name</th>
                                  <th style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}>IN</th>
                                  <th style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}>OUT</th>
                                  <th style={{ padding: '10px' }}>Location</th>
                                </tr>
                              </thead>
                              <tbody>
                                {tableStaff.map((s, idx) => {
                                  const isAbsent = !s.in;
                                  return (
                                    <tr key={idx} style={{ borderBottom: '1px solid #94a3b8', background: isAbsent ? '#fef08a' : 'white' }}>
                                      <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#334155' }}>{idx + 1}</td>
                                      <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', textAlign: 'left', color: '#334155' }}>{s.name}</td>
                                      <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#6366f1' }}>{s.in || ''}</td>
                                      <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#6366f1' }}>{s.out || ''}</td>
                                      <td style={{ padding: '10px', color: '#6366f1' }}>{isAbsent ? 'Absent' : 'In'}</td><td style={{ padding: '10px' }}><button onClick={() => setEditingAttendance(s)} style={{ background: 'transparent', border: 'none', color: '#38bdf8', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>Edit</button></td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {attendanceSubTab === 'holidays' && (
                    <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 20px 10px' }}>
                      <div style={{ background: 'white', padding: '20px', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '20px' }}>
                        <h3 style={{ marginTop: 0, color: '#1e293b' }}>Manage Holidays</h3>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end', marginBottom: '20px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Date</label>
                            <input type="date" value={newHoliday} onChange={(e) => setNewHoliday(e.target.value)} style={{ padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px' }} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>Description</label>
                            <input type="text" placeholder="Holiday name" value={newHolidayDesc} onChange={(e) => setNewHolidayDesc(e.target.value)} style={{ padding: '8px', border: '1px solid #cbd5e1', borderRadius: '4px', width: '250px' }} />
                          </div>
                          <button onClick={async () => {
                            if (!newHoliday) return;
                            const sb = getSupabase() as any;
                            const { data, error } = await sb.from('holidays').insert([{ holiday_date: newHoliday, description: newHolidayDesc }]).select();
                            if (!error && data) {
                              setHolidays([...holidays, ...data]);
                              setNewHoliday('');
                              setNewHolidayDesc('');
                            } else if (error) {
                              alert('Error: ' + error.message);
                            }
                          }} style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, cursor: 'pointer' }}>Add Holiday</button>
                        </div>
                        
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                          <thead>
                            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #cbd5e1' }}>
                              <th style={{ padding: '10px' }}>Date</th>
                              <th style={{ padding: '10px' }}>Description</th>
                              <th style={{ padding: '10px', width: '100px' }}>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {holidays.map((h, i) => (
                              <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <td style={{ padding: '10px' }}>{new Date(h.holiday_date).toLocaleDateString('en-GB')}</td>
                                <td style={{ padding: '10px' }}>{h.description}</td>
                                <td style={{ padding: '10px' }}>
                                  <button onClick={async () => {
                                    const sb = getSupabase() as any; await sb.from('holidays').delete().eq('id', h.id);
                                    setHolidays(holidays.filter(x => x.id !== h.id));
                                  }} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 600 }}>Delete</button>
                                </td>
                              </tr>
                            ))}
                            {holidays.length === 0 && (
                              <tr><td colSpan={3} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>No holidays added yet.</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {attendanceSubTab === 'staff_wise' && (() => {
                    const allStaffKeys = new Set<string>();
                    const allStaffOptions: any[] = [];
                    
                    attendanceStaffList.forEach(s => {
                      const key = (s.email || s.name || '').toLowerCase();
                      if (key && !allStaffKeys.has(key)) {
                        allStaffKeys.add(key);
                        allStaffOptions.push({ ...s, filterKey: key });
                      }
                    });
                    
                    // Removed activeStaffUsersList and activeAttendanceList adding logic
                    // allStaffOptions is already populated perfectly from attendanceStaffList

                    return (
                      <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px 20px 10px' }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Staff Member:</label>
                            <select 
                              value={attendanceStaffFilter} 
                              onChange={(e) => setAttendanceStaffFilter(e.target.value)}
                              style={{ padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '0.9rem', outline: 'none', background: 'white' }}
                            >
                              <option value="all">-- Select Staff --</option>
                              {allStaffOptions.map(s => <option key={s.filterKey} value={s.filterKey}>{s.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>Month:</label>
                            <div style={{ display: 'flex', border: '1px solid #cbd5e1', borderRadius: '4px', overflow: 'hidden' }}>
                              <select value={attendanceMonth} onChange={e => setAttendanceMonth(e.target.value)} style={{ padding: '8px 10px', border: 'none', fontSize: '0.9rem', outline: 'none', background: 'white' }}>
                                {Array.from({length: 12}).map((_, i) => <option key={i} value={i}>{new Date(0, i).toLocaleString('en', {month:'long'})}</option>)}
                              </select>
                              <span style={{ display: 'flex', alignItems: 'center', padding: '0 6px', background: 'white', borderLeft: '1px solid #cbd5e1' }}></span>
                              <select value={attendanceYear} onChange={e => setAttendanceYear(e.target.value)} style={{ padding: '8px 10px', border: 'none', fontSize: '0.9rem', outline: 'none', background: 'white' }}>
                                {[2023, 2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginTop: '22px' }}>
                            <button style={{ padding: '8px 16px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(37,99,235,0.2)' }}>SUBMIT</button>
                            <button onClick={() => window.print()} style={{ padding: '8px 16px', background: '#f97316', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(249,115,22,0.2)' }}>PRINT</button>
                            <button onClick={() => handleExportXLS(`Staff_Wise_Attendance_${attendanceMonth}_${attendanceYear}`)} style={{ padding: '8px 16px', background: '#38bdf8', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', boxShadow: '0 2px 4px rgba(56,189,248,0.2)' }}>EXPORT AS XLS</button>
                          </div>
                        </div>

                        {(() => {
                          if (attendanceStaffFilter === 'all') {
                            return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Please select a staff member to view their report.</div>;
                          }

                          const selectedStaff = allStaffOptions.find(s => s.filterKey === attendanceStaffFilter) || { name: attendanceStaffFilter };
                          const m = parseInt(attendanceMonth);
                          const y = parseInt(attendanceYear);
                          const daysInMonth = new Date(y, m + 1, 0).getDate();
                          const days = Array.from({length: daysInMonth}, (_, i) => i + 1);

                          // Pre-process attendance data
                          const staffLogs = new Map();
                          
                          activeAttendanceList.forEach(log => {
                            const logEmail = (log.email || '').toLowerCase();
                            const logNamePrefix = logEmail.split('@')[0];
                            const sName = (log.staff_name || '').toLowerCase();
                            
                            let keyFound = null;
                            if (logEmail && logEmail === attendanceStaffFilter) {
                              keyFound = logEmail;
                            } else {
                              const vEmail = (selectedStaff.email || '').toLowerCase();
                              if (logEmail && vEmail === logEmail) keyFound = attendanceStaffFilter;
                              else {
                                const vName = (selectedStaff.name || '').toLowerCase();
                                if (logNamePrefix && vName && vName.includes(logNamePrefix)) keyFound = attendanceStaffFilter;
                                else if (sName && vName && (vName === sName || vName.includes(sName) || sName.includes(vName))) keyFound = attendanceStaffFilter;
                              }
                            }
                            
                            if (keyFound) {
                              const date = new Date(log.login_time || log.loginTime);
                              if (date.getMonth() === m && date.getFullYear() === y) {
                                const d = date.getDate();
                                if (!staffLogs.has(d)) {
                                  staffLogs.set(d, { in: log.login_time || log.loginTime, out: log.logout_time || log.logoutTime });
                                } else {
                                  const current = staffLogs.get(d);
                                  if (new Date(log.login_time || log.loginTime) < new Date(current.in)) {
                                    current.in = log.login_time || log.loginTime;
                                  }
                                  if (log.logout_time || log.logoutTime) {
                                    if (!current.out || new Date(log.logout_time || log.logoutTime) > new Date(current.out)) {
                                      current.out = log.logout_time || log.logoutTime;
                                    }
                                  }
                                }
                              }
                            }
                          });

                          return (
                            <div style={{ overflowX: 'auto', border: '1px solid #94a3b8', background: 'white' }}>
                              <table id="attendance-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', fontSize: '0.9rem' }}>
                                <thead>
                                  <tr>
                                    <th colSpan={5} style={{ padding: '10px', fontSize: '1.1rem', fontWeight: 600, borderBottom: '1px solid #94a3b8', color: '#1e293b' }}>
                                      Attendance Report - {selectedStaff.name} ({new Date(y, m).toLocaleString('en', {month:'long'})} {y})
                                    </th>
                                  </tr>
                                  <tr style={{ borderBottom: '1px solid #94a3b8', background: '#f8fafc' }}>
                                    <th style={{ padding: '10px', borderRight: '1px solid #94a3b8', width: '80px' }}>Date</th>
                                    <th style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}>Day</th>
                                    <th style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}>Check-In</th>
                                    <th style={{ padding: '10px', borderRight: '1px solid #94a3b8' }}>Check-Out</th>
                                    <th style={{ padding: '10px' }}>Status</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {days.map(d => {
                                    const dateObj = new Date(y, m, d);
                                    const dateStr = dateObj.toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric'}).replace(/\//g, '-');
                                    const dayName = dateObj.toLocaleDateString('en-US', {weekday: 'short'});
                                    const isSunday = dateObj.getDay() === 0;
                                    const log = staffLogs.get(d);
                                    
                                    let inTime = '';
                                    let outTime = '';
                                    let status = isSunday ? 'Sunday' : 'Absent';
                                    let statusColor = isSunday ? '#eab308' : '#ef4444';
                                    let rowBg = (isSunday || !log) ? '#fef08a' : 'white';

                                    if (log) {
                                      inTime = new Date(log.in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                      if (log.out) {
                                        outTime = new Date(log.out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                      }
                                      status = 'Present';
                                      statusColor = '#22c55e';
                                      rowBg = 'white';
                                    }

                                    return (
                                      <tr key={d} style={{ borderBottom: '1px solid #94a3b8', background: rowBg }}>
                                        <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#334155', fontWeight: 600 }}>{dateStr}</td>
                                        <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#64748b' }}>{dayName}</td>
                                        <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#6366f1' }}>{inTime}</td>
                                        <td style={{ padding: '10px', borderRight: '1px solid #94a3b8', color: '#6366f1' }}>{outTime}</td>
                                        <td style={{ padding: '10px', color: statusColor, fontWeight: 700 }}>{status}</td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          );
                        })()}
                      </div>
                    );
                  })()}
                  </>
                    );
                  })()}
                </div>
              )}


              {/* ─── SEA MEMBERS TAB ─── */}
              {activeTab === 'sea_members' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1B3A5C', margin: 0 }}>SEA Members</h3>
                      <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px', margin: 0 }}>Social Entitlement Animators Details</p>
                    </div>
                    <button onClick={() => { setEditingSeaMember(null); setIsEditSeaMemberOpen(true); }} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', padding: '8px 16px', borderRadius: '8px', border: 'none', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 12px rgba(42,157,143,0.2)' }}>
                      <Plus size={16} /> Add Member
                    </button>
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                    {seaMembersList.map((m) => (
                      <div 
                        key={m.id} 
                        onClick={() => setSelectedSeaMember(selectedSeaMember?.id === m.id ? null : m)}
                        style={{ 
                          background: 'white', borderRadius: '12px', border: selectedSeaMember?.id === m.id ? '2px solid #2A9D8F' : '1px solid #e2e8f0', 
                          padding: '16px', cursor: 'pointer', transition: 'all 0.2s ease',
                          boxShadow: selectedSeaMember?.id === m.id ? '0 4px 12px rgba(42,157,143,0.1)' : 'none'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 6px' }}>{m.name}</h4>
                            <span style={{ fontSize: '0.7rem', color: '#64748b', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>Click to {selectedSeaMember?.id === m.id ? 'hide' : 'view'} details</span>
                          </div>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); setEditingSeaMember(m); setIsEditSeaMemberOpen(true); }}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', borderRadius: '6px', transition: 'background 0.2s' }}
                              onMouseOver={(e) => e.currentTarget.style.background = '#f1f5f9'}
                              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                              title="Edit SEA Member"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); handleDeleteSeaMember(m.id); }}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', borderRadius: '6px', transition: 'background 0.2s' }}
                              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                              onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                              title="Delete SEA Member"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        {selectedSeaMember?.id === m.id && (
                          <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0', animation: 'fadeIn 0.2s ease-in' }}>
                            <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0, whiteSpace: 'pre-wrap' }}>
                              {m.details}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ background: '#f8fafc', padding: '18px 28px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 22px', borderRadius: '10px', border: '1.5px solid #cbd5e1',
              background: 'white', color: '#475569', fontSize: '0.86rem', fontWeight: 700, cursor: 'pointer',
              transition: 'all 150ms'
            }}
            onMouseOver={e => (e.currentTarget.style.borderColor = '#94a3b8')}
            onMouseOut={e => (e.currentTarget.style.borderColor = '#cbd5e1')}
          >
            Close Directory
          </button>
        </div>
      </div>

      {/* Sub modals rendering */}
      {isEditEventOpen && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setIsEditEventOpen(false)}
          onSave={handleSaveEvent}
        />
      )}
      
      {detailedEvent && (
        <EventDetailModal
          event={detailedEvent}
          onClose={() => setDetailedEvent(null)}
          onLogChange={loadData}
        />
      )}

      {isEditStaffOpen && (
        <EditStaffModal
          staff={editingStaff}
          onClose={() => setIsEditStaffOpen(false)}
          onSave={handleSaveStaff}
        />
      )}

      {isEditCollectiveOpen && (
        <EditCollectiveModal
          collective={editingCollective}
          onClose={() => setIsEditCollectiveOpen(false)}
          onSave={handleSaveCollective}
        />
      )}

      {isEditSeaMemberOpen && (
        <EditSeaMemberModal
          member={editingSeaMember}
          onClose={() => setIsEditSeaMemberOpen(false)}
          onSave={handleSaveSeaMember}
        />
      )}

      {/* Eye Icon View Modal: Event Report Details & Images */}
      {viewingEventReport && (() => {
        const allImgs = Array.from(new Set([
          ...(viewingEventReport.images || []),
          ...(viewingEventReport.parentEvent?.images || [])
        ])).filter(Boolean);
        return (
          <div style={{ position: 'fixed', inset: 0, zIndex: 990, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setViewingEventReport(null)}>
            <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '620px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
              <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Event & Achievement Details</h3>
                <button onClick={() => setViewingEventReport(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
              </div>
              <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Event Type</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 700, color: '#1B3A5C', fontSize: '0.9rem' }}>{viewingEventReport.eventType}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Date &amp; Time</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>
                      {formatDateDashes(viewingEventReport.event_date)} ({formatTime12Hr(viewingEventReport.start_time)} to {formatTime12Hr(viewingEventReport.end_time)})
                    </p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Village Name</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{viewingEventReport.villageName}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Group Name</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{viewingEventReport.groupName}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Staff Name</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{viewingEventReport.staffName}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Resource Person</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{viewingEventReport.cleanResourcePerson || '—'}</p>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Participants</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 800, color: '#2A9D8F', fontSize: '0.95rem' }}>
                      M:{viewingEventReport.maleCount}, F:{viewingEventReport.femaleCount}, T:{viewingEventReport.totalCount}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1B3A5C', textTransform: 'uppercase', margin: '0 0 10px' }}>Event Images ({allImgs.length})</h4>
                  {allImgs.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1', color: '#94a3b8', fontSize: '0.85rem' }}>
                      No images uploaded for this event.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
                      {allImgs.map((img: string, idx: number) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Event ${idx + 1}`}
                          onClick={() => setPreviewImageUrl(img)}
                          style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                          title="Click to enlarge"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setViewingEventReport(null)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 700, cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Edit Modal: Event Report */}
      {isEditEventReportOpen && editingEventReport && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 990, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setIsEditEventReportOpen(false)}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '28px', width: '100%', maxWidth: '520px', maxHeight: '88vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 18px' }}>Edit Event Report</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Event Date</label>
                <input type="date" value={editingEventReport.event_date || ''} onChange={e => setEditingEventReport({ ...editingEventReport, event_date: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Start Time</label>
                  <input type="time" value={editingEventReport.start_time || ''} onChange={e => setEditingEventReport({ ...editingEventReport, start_time: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>End Time</label>
                  <input type="time" value={editingEventReport.end_time || ''} onChange={e => setEditingEventReport({ ...editingEventReport, end_time: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Village Name</label>
                  <input type="text" value={editingEventReport.villageName === '—' ? '' : (editingEventReport.villageName || '')} onChange={e => setEditingEventReport({ ...editingEventReport, villageName: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Group Name</label>
                  <input type="text" value={editingEventReport.groupName === '—' ? '' : (editingEventReport.groupName || '')} onChange={e => setEditingEventReport({ ...editingEventReport, groupName: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Staff Name</label>
                  <input type="text" value={editingEventReport.staffName === '—' ? '' : (editingEventReport.staffName || '')} onChange={e => setEditingEventReport({ ...editingEventReport, staffName: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Resource Person</label>
                  <input type="text" value={editingEventReport.cleanResourcePerson || ''} onChange={e => setEditingEventReport({ ...editingEventReport, cleanResourcePerson: e.target.value })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Male (M)</label>
                  <input type="number" min="0" value={editingEventReport.maleCount ?? 0} onChange={e => {
                    const m = parseInt(e.target.value, 10) || 0;
                    const f = parseInt(editingEventReport.femaleCount, 10) || 0;
                    setEditingEventReport({ ...editingEventReport, maleCount: m, totalCount: m + f });
                  }} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Female (F)</label>
                  <input type="number" min="0" value={editingEventReport.femaleCount ?? 0} onChange={e => {
                    const f = parseInt(e.target.value, 10) || 0;
                    const m = parseInt(editingEventReport.maleCount, 10) || 0;
                    setEditingEventReport({ ...editingEventReport, femaleCount: f, totalCount: m + f });
                  }} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>Total (T)</label>
                  <input type="number" min="0" value={editingEventReport.totalCount ?? 0} onChange={e => setEditingEventReport({ ...editingEventReport, totalCount: parseInt(e.target.value, 10) || 0 })} style={{ width: '100%', padding: '9px 12px', border: '1.5px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setIsEditEventReportOpen(false)} style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={() => handleSaveEventReport(editingEventReport)} style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Eye Icon View Modal: CC Meeting Details & Images */}
      {viewingCcLog && (() => {
        const imgs: string[] = Array.isArray(viewingCcLog.images)
          ? viewingCcLog.images
          : (typeof viewingCcLog.images === 'string' && viewingCcLog.images.trim() ? [viewingCcLog.images] : []);
        return (
          <div style={{ position: 'fixed', inset: 0, zIndex: 990, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={() => setViewingCcLog(null)}>
            <div style={{ background: 'white', borderRadius: '20px', width: '100%', maxWidth: '580px', maxHeight: '88vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)' }} onClick={e => e.stopPropagation()}>
              <div style={{ background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>CC Meeting Details &amp; Images</h3>
                <button onClick={() => setViewingCcLog(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><X size={16} /></button>
              </div>
              <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Group Name</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 700, color: '#1B3A5C', fontSize: '0.9rem' }}>{viewingCcLog.collective_name || '—'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Village</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{viewingCcLog.village || '—'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Date of Meeting</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>{formatDateDashes(viewingCcLog.meeting_date)}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Timings</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>
                      {formatTime12Hr(viewingCcLog.start_date)} to {formatTime12Hr(viewingCcLog.end_date)}
                    </p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>No of Participants</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 800, color: '#2A9D8F', fontSize: '0.95rem' }}>{viewingCcLog.participants_added ?? 0}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Members</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 800, color: '#1B3A5C', fontSize: '0.95rem' }}>{viewingCcLog.totalMembers ?? '—'}</p>
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Submitted By</span>
                    <p style={{ margin: '2px 0 0', fontWeight: 600, color: '#475569', fontSize: '0.84rem' }}>{viewingCcLog.staff_email || '—'}</p>
                  </div>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.82rem', fontWeight: 800, color: '#1B3A5C', textTransform: 'uppercase', margin: '0 0 10px' }}>Meeting Images ({imgs.length})</h4>
                  {imgs.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1', color: '#94a3b8', fontSize: '0.85rem' }}>
                      No images uploaded for this CC meeting.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' }}>
                      {imgs.map((img: string, idx: number) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`CC Meeting ${idx + 1}`}
                          onClick={() => setPreviewImageUrl(img)}
                          style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #cbd5e1', cursor: 'pointer' }}
                          title="Click to enlarge"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ padding: '14px 24px', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setViewingCcLog(null)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 700, cursor: 'pointer' }}>Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      <style>{`
        @keyframes scaleInModal {
          from { transform: scale(0.95); opacity: 0; }
          to   { transform: scale(1); opacity: 1; }
        }
      `}</style>
      {isEditCcLogModalOpen && editingCcLog && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }} onClick={() => setIsEditCcLogModalOpen(false)}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '32px', width: '100%', maxWidth: '500px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', position: 'relative' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '0 0 24px' }}>Edit CC Meeting Log</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Group Name</label>
                <input type="text" value={editingCcLog.collective_name || ''} onChange={e => setEditingCcLog({...editingCcLog, collective_name: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Date of Meeting</label>
                <input type="date" value={editingCcLog.meeting_date || ''} onChange={e => setEditingCcLog({...editingCcLog, meeting_date: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Start Time</label>
                  <input type="text" value={editingCcLog.start_date || ''} onChange={e => setEditingCcLog({...editingCcLog, start_date: e.target.value})} placeholder="e.g. 16:00" style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>End Time</label>
                  <input type="text" value={editingCcLog.end_date || ''} onChange={e => setEditingCcLog({...editingCcLog, end_date: e.target.value})} placeholder="e.g. 16:50" style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Village</label>
                <input type="text" value={editingCcLog.village || ''} onChange={e => setEditingCcLog({...editingCcLog, village: e.target.value})} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>No of Participants</label>
                <input type="number" value={editingCcLog.participants_added || 0} onChange={e => setEditingCcLog({...editingCcLog, participants_added: parseInt(e.target.value, 10) || 0})} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button onClick={() => setIsEditCcLogModalOpen(false)} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSaveCcLog} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
      {editingAttendance && <EditAttendanceModal attendance={editingAttendance} onClose={() => setEditingAttendance(null)} onSave={handleSaveAttendance} />}
      {previewImageUrl && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', flexDirection: 'column' }} onClick={() => setPreviewImageUrl(null)}>
          <div style={{ alignSelf: 'flex-end', marginBottom: '10px' }}>
             <button onClick={() => setPreviewImageUrl(null)} style={{ background: 'white', color: 'black', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'inline-flex' }}><X size={20} /></button>
          </div>
          <img src={previewImageUrl} alt="Expanded CC Meeting Attachment" style={{ maxWidth: '100%', maxHeight: '80vh', objectFit: 'contain', borderRadius: '8px' }} onClick={e => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}


// ─── Survey Detail Panel ────────────────────────────────────────────
function SurveyDetailPanel({ survey, onClose }: { survey: DraftSurvey; onClose: () => void }) {
  const navigate = useNavigate();
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({ household: true });

  const [loadingEdit, setLoadingEdit] = useState(false);

  const handleEdit = async () => {
    setLoadingEdit(true);
    try {
      const fullDetail = await fetchSurveyDetail(survey.id);
      onClose();
      navigate(`/staff/survey/${survey.id}`, { state: { survey: fullDetail } });
    } catch (err) {
      console.error("Failed to load survey details for editing:", err);
      onClose();
      navigate(`/staff/survey/${survey.id}`, { state: { survey } });
    } finally {
      setLoadingEdit(false);
    }
  };

  const toggle = (key: string) => setOpenSections(s => ({ ...s, [key]: !s[key] }));

  const Section = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
    <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' }}>
      <button
        onClick={() => toggle(id)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: openSections[id] ? '#f8fafc' : 'white', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.88rem', color: '#1e293b' }}
      >
        {title}
        {openSections[id] ? <ChevronUp size={15} color="#64748b" /> : <ChevronDown size={15} color="#64748b" />}
      </button>
      {openSections[id] && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid #f1f5f9', background: 'white' }}>
          {children}
        </div>
      )}
    </div>
  );

  const Field = ({ label, value }: { label: string; value?: string | number | null }) => (
    <div style={{ marginBottom: '8px' }}>
      <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
      <p style={{ margin: '2px 0 0', fontSize: '0.88rem', color: value ? '#1e293b' : '#cbd5e1', fontWeight: value ? 500 : 400 }}>
        {value || '—'}
      </p>
    </div>
  );

  const checkedDocs = (map: Record<string, boolean> = {}) =>
    Object.entries(map)
      .filter(([k, v]) => v && k !== 'id' && k !== 'member_id' && k !== 'created_at' && k !== 'updated_at')
      .map(([k]) => k.replace(/_/g, ' '))
      .join(', ') || '—';

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', justifyContent: 'flex-end',
      background: 'rgba(0,0,0,0.4)',
      backdropFilter: 'blur(4px)',
    }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%', maxWidth: '480px', height: '100%',
          background: 'white', overflowY: 'auto',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.2)',
          animation: 'slideInRight 240ms ease',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Panel header */}
        <div style={{
          background: 'linear-gradient(135deg,#1B3A5C,#0f3d38)',
          padding: '20px 24px',
          position: 'sticky', top: 0, zIndex: 10,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h2 style={{ color: 'white', fontWeight: 800, fontSize: '1.1rem', margin: 0 }}>
                Household {survey.household.household_number || 'N/A'}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem', margin: '4px 0 0' }}>
                {survey.household.hamlet_code} · {survey.household.staff_name}
              </p>
            </div>
            <button
              onClick={onClose}
              style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
            >
              <X size={16} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(42,157,143,0.25)', color: '#34d399', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, padding: '2px 10px' }}>
              ✓ Submitted
            </span>
            <span style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', borderRadius: '999px', fontSize: '0.72rem', padding: '2px 10px' }}>
              {survey.members.length} member{survey.members.length !== 1 ? 's' : ''}
            </span>
            <span style={{ background: 'rgba(255,183,3,0.2)', color: '#FFB703', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px' }}>
              {survey.household.economic_status || 'Status N/A'}
            </span>
          </div>

          {/* Admin edit button */}
          <button
            onClick={handleEdit}
            disabled={loadingEdit}
            style={{
              marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px', borderRadius: '8px', border: 'none',
              background: 'rgba(255,255,255,0.18)',
              color: 'white', fontWeight: 600, fontSize: '0.82rem', cursor: loadingEdit ? 'not-allowed' : 'pointer',
              transition: 'background 200ms', opacity: loadingEdit ? 0.7 : 1
            }}
            onMouseOver={e => { if (!loadingEdit) e.currentTarget.style.background = 'rgba(255,255,255,0.28)'; }}
            onMouseOut={e => { if (!loadingEdit) e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; }}
          >
            <Pencil size={13} /> {loadingEdit ? 'Loading details...' : 'Edit This Survey'}
          </button>
        </div>

        {/* Panel body */}
        <div style={{ padding: '16px' }}>

          <Section id="household" title="📋 Household Information">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <Field label="Date" value={survey.household.date} />
              <Field label="Staff" value={survey.household.staff_name} />
              <Field label="Hamlet Code" value={survey.household.hamlet_code} />
              <Field label="Household No." value={survey.household.household_number} />
              <Field label="Economic Status" value={survey.household.economic_status} />
              <Field label="Religion" value={survey.household.religion} />
              <Field label="Community" value={survey.household.community} />
              <Field label="Block" value={survey.household.block} />
              <Field label="Village" value={survey.household.village} />
              <Field label="Panchayath" value={survey.household.village_panchayath} />
              <Field label="Door No." value={survey.household.door_no} />
            </div>
            {survey.household.remarks && (
              <div style={{ marginTop: '8px', padding: '8px 12px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.84rem', color: '#475569' }}>
                <strong>Remarks:</strong> {survey.household.remarks}
              </div>
            )}
          </Section>

          <Section id="other_services" title="🛠️ Other Services">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: '#475569' }}>Lamination</span>
                <span style={{ fontWeight: 600, color: survey.household.lamination ? '#10b981' : '#94a3b8' }}>
                  {survey.household.lamination ? 'Yes' : 'No'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: '#475569' }}>E-Sevai Service Charges</span>
                <span style={{ fontWeight: 600, color: survey.household.e_sevai_service_charges ? '#10b981' : '#64748b' }}>
                  {survey.household.e_sevai_service_charges ? 'Yes' : 'No'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <span style={{ color: '#475569' }}>Digital Safety Measures</span>
                <span style={{ fontWeight: 600, color: survey.household.digital_safety_measures ? '#10b981' : '#64748b' }}>
                  {survey.household.digital_safety_measures ? 'Yes' : 'No'}
                </span>
              </div>
              {(() => {
                const otherSelected = (survey.household as any).other_services_selected || {};
                const customEntries = Object.entries(otherSelected).filter(([key]) => 
                  !key.toLowerCase().includes('lamination') && 
                  !key.toLowerCase().includes('e-sevai') && 
                  !key.toLowerCase().includes('sevai') && 
                  !key.toLowerCase().includes('safety') &&
                  !key.startsWith('os-')
                );
                return customEntries.map(([name, isChecked]) => (
                  <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                    <span style={{ color: '#475569' }}>{name}</span>
                    <span style={{ fontWeight: 600, color: isChecked ? '#10b981' : '#64748b' }}>
                      {isChecked ? 'Yes' : 'No'}
                    </span>
                  </div>
                ));
              })()}
            </div>
          </Section>

          {survey.members.map((member, i) => (
            <Section key={member.id} id={`member-${i}`} title={`👤 ${member.name || `Member ${i + 1}`}`}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px', marginBottom: '10px' }}>
                <Field label="Relationship" value={member.relationship} />
                <Field label="Age" value={member.age?.toString()} />
                <Field label="Gender" value={member.gender} />
                <Field label="Marital Status" value={member.marital_status} />
                <Field label="Occupation" value={member.occupation} />
                <Field label="Qualification" value={member.qualification} />
                <Field label="Mobile" value={member.mbl_number} />
                <Field label="Head of Family" value={member.head_of_family ? 'Yes' : 'No'} />
              </div>

              {/* Documents for this member */}
              {survey.documents[member.id!] && (
                <div style={{ marginTop: '8px' }}>
                  <p style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Documents Available</p>
                  <p style={{ fontSize: '0.82rem', color: '#334155' }}>
                    {checkedDocs(survey.documents[member.id!] as Record<string, boolean>)}
                  </p>
                </div>
              )}

              {/* Corrections for this member */}
              {survey.corrections[member.id!] && Object.keys(survey.corrections[member.id!]).length > 0 && (
                <div style={{ marginTop: '8px', padding: '8px 12px', background: '#fff7ed', borderRadius: '8px', border: '1px solid #fed7aa' }}>
                  <p style={{ fontSize: '0.72rem', color: '#c2410c', fontWeight: 700, textTransform: 'uppercase', marginBottom: '6px' }}>Corrections Required</p>
                  {Object.entries(survey.corrections[member.id!]).map(([docId, subtypes]) => {
                    if (!subtypes || typeof subtypes !== 'object') return null;
                    const checkedTypes = Object.entries(subtypes as Record<string, boolean>).filter(([, v]) => v).map(([k]) => k.replace(/_/g, ' '));
                    if (checkedTypes.length === 0) return null;
                    return (
                      <div key={docId} style={{ fontSize: '0.8rem', color: '#9a3412', marginBottom: '4px' }}>
                        <strong>{docId.replace(/_/g, ' ')}:</strong> {checkedTypes.join(', ')}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Schemes */}
              {survey.schemes[member.id!] && (
                <div style={{ marginTop: '8px' }}>
                  <p style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Schemes</p>
                  <p style={{ fontSize: '0.82rem', color: '#334155' }}>
                    {checkedDocs(survey.schemes[member.id!] as Record<string, boolean>)}
                  </p>
                </div>
              )}
            </Section>
          ))}

          <p style={{ textAlign: 'center', fontSize: '0.72rem', color: '#cbd5e1', marginTop: '16px' }}>
            Submitted {new Date(survey.lastSavedAt).toLocaleString()}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Edit Requests Tab ──────────────────────────────────────────────
function EditRequestsTab() {
  const { requests, approveRequest, rejectRequest } = useEditRequestStore();
  const { drafts } = useDraftStore();
  const navigate = useNavigate();
  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const [loadingEdit, setLoadingEdit] = useState(false);

  const handleEditSurvey = async (surveyId: string) => {
    setLoadingEdit(true);
    try {
      const fullDetail = await fetchSurveyDetail(surveyId);
      navigate(`/staff/survey/${surveyId}`, { state: { survey: fullDetail } });
    } catch (err) {
      console.error("Failed to load survey for editing:", err);
      alert("Failed to load survey details from the server.");
    } finally {
      setLoadingEdit(false);
    }
  };

  const allRequests = Object.values(requests).sort(
    (a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime()
  );
  const pendingCount = allRequests.filter(r => r.status === 'pending').length;

  const statusStyle: Record<string, { bg: string; color: string; icon: React.ReactNode }> = {
    pending:  { bg: '#fef9c3', color: '#854d0e',  icon: <Clock size={13} /> },
    approved: { bg: '#dcfce7', color: '#14532d',  icon: <CheckCheck size={13} /> },
    rejected: { bg: '#fee2e2', color: '#991b1b',  icon: <XCircle size={13} /> },
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>Edit Requests</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
            {pendingCount > 0 ? `${pendingCount} pending request${pendingCount > 1 ? 's' : ''} awaiting your review` : 'No pending requests'}
          </p>
        </div>
      </div>

      {allRequests.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', padding: '60px 24px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
          <Bell size={48} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontWeight: 500 }}>No edit requests yet</p>
          <p style={{ color: '#cbd5e1', fontSize: '0.82rem', marginTop: '4px' }}>Staff requests to edit submitted surveys will appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {allRequests.map(req => {
            const survey = drafts[req.surveyId];
            const st = statusStyle[req.status];
            return (
              <div
                key={req.surveyId}
                style={{
                  background: 'white', borderRadius: '14px', border: '1px solid #f1f5f9',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.05)', overflow: 'hidden',
                }}
              >
                {/* Card header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid #f8fafc' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Home size={17} color="white" />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#1e293b', margin: 0 }}>
                        Household {req.householdNumber || 'N/A'}
                      </p>
                      <p style={{ fontSize: '0.74rem', color: '#94a3b8', margin: '2px 0 0' }}>
                        <User2 size={11} style={{ display: 'inline', marginRight: '3px' }} />
                        {req.staffEmail} &nbsp;·&nbsp;
                        <MapPin size={11} style={{ display: 'inline', marginRight: '3px' }} />
                        {req.hamletCode || '—'}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '5px', background: st.bg, color: st.color, borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px' }}>
                      {st.icon} {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                    </span>
                    {/* Admin can always edit the survey directly */}
                    <button
                      onClick={() => handleEditSurvey(req.surveyId)}
                      disabled={loadingEdit}
                      style={{ display: 'flex', alignItems: 'center', gap: '5px', background: 'rgba(42,157,143,0.1)', color: '#2A9D8F', border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', opacity: loadingEdit ? 0.6 : 1 }}
                    >
                      <Pencil size={13} /> {loadingEdit ? 'Loading...' : 'Edit Survey'}
                    </button>
                  </div>
                </div>

                {/* Request details + actions */}
                <div style={{ padding: '12px 20px' }}>
                  <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '0 0 10px' }}>
                    Requested: {new Date(req.requestedAt).toLocaleString()}
                    {req.reviewedAt && <> &nbsp;·&nbsp; Reviewed: {new Date(req.reviewedAt).toLocaleString()}</>}
                    {req.reviewNote && <> &nbsp;·&nbsp; Note: <em>{req.reviewNote}</em></>}
                  </p>

                  {req.status === 'pending' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => approveRequest(req.surveyId)}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'linear-gradient(135deg,#10b981,#059669)', color: 'white', border: 'none', borderRadius: '8px', padding: '8px 18px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        <CheckCheck size={14} /> Approve
                      </button>
                      <input
                        type="text"
                        placeholder="Optional rejection note…"
                        value={rejectNotes[req.surveyId] || ''}
                        onChange={e => setRejectNotes(n => ({ ...n, [req.surveyId]: e.target.value }))}
                        style={{ flex: 1, minWidth: '160px', border: '1.5px solid #e2e8f0', borderRadius: '8px', padding: '7px 12px', fontSize: '0.82rem', fontFamily: 'inherit', outline: 'none' }}
                        onFocus={e => (e.target.style.borderColor = '#ef4444')}
                        onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
                      />
                      <button
                        onClick={() => rejectRequest(req.surveyId, rejectNotes[req.surveyId])}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: '8px', padding: '8px 18px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}

                  {req.status === 'approved' && survey && (
                    <p style={{ fontSize: '0.78rem', color: '#065f46', margin: 0 }}>
                      ✓ Staff can now edit this survey. Survey last updated: {new Date(survey.lastSavedAt).toLocaleString()}
                    </p>
                  )}

                  {req.status === 'rejected' && (
                    <p style={{ fontSize: '0.78rem', color: '#991b1b', margin: 0 }}>
                      ✗ Request rejected. Staff has been notified.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Submitted Surveys Tab ──────────────────────────────────────────
function SubmittedSurveysTab({ surveys }: { surveys: DraftSurvey[] }) {
  const [search, setSearch] = useState('');
  const [selectedStaff, setSelectedStaff] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSurvey, setSelectedSurvey] = useState<DraftSurvey | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const handleViewDetails = async (surveySummary: DraftSurvey) => {
    setLoadingDetail(true);
    try {
      const fullDetail = await fetchSurveyDetail(surveySummary.id);
      setSelectedSurvey(fullDetail);
    } catch (err) {
      console.error("Failed to load details:", err);
      alert("Failed to load survey details from the server.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const submitted = surveys;

  // Extract unique staff names from the surveys and local storage
  const localStaff = localStorage.getItem('care_portal_staff');
  const allStaffData = localStaff ? JSON.parse(localStaff) : INITIAL_STAFF_DETAILS;
  const allStaffNames = allStaffData.map((s: any) => s.name);
  
  const uniqueStaff = Array.from(
    new Set([
      ...allStaffNames,
      ...submitted.map(s => s.household.staff_name).filter(Boolean)
    ])
  ).sort() as string[];

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedStaff]);

  const filtered = submitted.filter(s => {
    const q = search.toLowerCase();
    const matchesSearch = (
      s.household.household_number?.toLowerCase().includes(q) ||
      s.household.staff_name?.toLowerCase().includes(q) ||
      s.household.hamlet_code?.toLowerCase().includes(q) ||
      s.household.economic_status?.toLowerCase().includes(q)
    );
    const matchesStaff = selectedStaff === 'All' || s.household.staff_name === selectedStaff;
    return matchesSearch && matchesStaff;
  });

  // Pagination calculations
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const activePage = Math.min(currentPage, totalPages);
  const startIdx = (activePage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedSurveys = filtered.slice(startIdx, endIdx);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (activePage > 3) {
        pages.push('...');
      }
      const start = Math.max(2, activePage - 1);
      const end = Math.min(totalPages - 1, activePage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (activePage < totalPages - 2) {
        pages.push('...');
      }
      if (!pages.includes(totalPages)) {
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const exportSurveys = () => {
    const rows = submitted.map(s => ({
      'Household No.': s.household.household_number || '',
      'Staff': s.household.staff_name || '',
      'Hamlet Code': s.household.hamlet_code || '',
      'Date': s.household.date || '',
      'Economic Status': s.household.economic_status || '',
      'Members': s.members.length,
      'Lamination': s.household.lamination ? 'Yes' : 'No',
      'E-Sevai Charges': s.household.e_sevai_service_charges ? 'Yes' : 'No',
      'Digital Safety': s.household.digital_safety_measures ? 'Yes' : 'No',
      'Submitted At': new Date(s.lastSavedAt).toLocaleString(),
      'Remarks': s.household.remarks || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Submitted Surveys');
    XLSX.writeFile(wb, 'Submitted_Surveys.xlsx');
  };

  const statusBadge = (status?: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      BPL: { bg: '#fef9c3', color: '#854d0e' },
      APL: { bg: '#dbeafe', color: '#1e40af' },
      Others: { bg: '#f3f4f6', color: '#374151' },
    };
    const style = map[status || ''] || { bg: '#f3f4f6', color: '#374151' };
    return (
      <span style={{ background: style.bg, color: style.color, borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, padding: '2px 9px' }}>
        {status || 'N/A'}
      </span>
    );
  };

  return (
    <div className="animate-fade-in">
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
            Submitted Surveys
          </h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
            Total Households Surveyed: 6,528 &nbsp;·&nbsp; Total Individuals: 21,777
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              id="surveys-search"
              type="text"
              placeholder="Search by household, hamlet, staff…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                paddingLeft: '32px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px',
                border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.84rem',
                fontFamily: 'inherit', outline: 'none', width: '240px',
                background: 'white', color: '#1e293b',
              }}
              onFocus={e => (e.target.style.borderColor = '#2A9D8F')}
              onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
            />
          </div>

          {/* Staff Filter */}
          <div style={{ position: 'relative' }}>
            <select
              id="surveys-staff-filter"
              value={selectedStaff}
              onChange={e => setSelectedStaff(e.target.value)}
              style={{
                paddingLeft: '12px', paddingRight: '32px', paddingTop: '8px', paddingBottom: '8px',
                border: '1.5px solid #e2e8f0', borderRadius: '8px', fontSize: '0.84rem',
                fontFamily: 'inherit', outline: 'none', width: '180px',
                background: 'white', color: '#1e293b',
                cursor: 'pointer',
                appearance: 'none',
              }}
              onFocus={e => (e.target.style.borderColor = '#2A9D8F')}
              onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
            >
              <option value="All">All Staff</option>
              {uniqueStaff.map(staff => (
                <option key={staff} value={staff}>{staff}</option>
              ))}
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
          </div>

          <button
            id="surveys-export"
            onClick={exportSurveys}
            className="btn-accent"
            style={{ padding: '9px 18px', fontSize: '0.84rem' }}
          >
            <Download size={15} /> Export Excel
          </button>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div style={{ background: 'white', borderRadius: '16px', padding: '60px 24px', textAlign: 'center', border: '1px solid #f1f5f9' }}>
          <ClipboardList size={48} color="#e2e8f0" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontWeight: 500 }}>
            {search || selectedStaff !== 'All' ? 'No surveys match your filters.' : 'No surveys submitted yet.'}
          </p>
          <p style={{ color: '#cbd5e1', fontSize: '0.82rem', marginTop: '4px' }}>
            Submitted surveys from staff will appear here.
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #f1f5f9', overflow: 'hidden', boxShadow: '0 2px 16px rgba(0,0,0,0.06)' }}>
          {/* Table header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr 1fr 100px 80px 120px 48px',
            padding: '10px 20px',
            background: '#f8fafc',
            borderBottom: '1px solid #e2e8f0',
            fontSize: '0.72rem', fontWeight: 700, color: '#64748b',
            textTransform: 'uppercase', letterSpacing: '0.06em',
          }}>
            <span>Household</span>
            <span>Staff / Hamlet</span>
            <span>Submitted</span>
            <span>Status</span>
            <span>Members</span>
            <span>Date</span>
            <span></span>
          </div>

          {/* Rows */}
          {paginatedSurveys.map((survey, i) => (
            <div
              key={survey.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr 100px 80px 120px 48px',
                padding: '14px 20px',
                borderBottom: i < paginatedSurveys.length - 1 ? '1px solid #f8fafc' : 'none',
                alignItems: 'center',
                transition: 'background 150ms',
                cursor: 'pointer',
                background: 'white',
              }}
              onMouseOver={e => (e.currentTarget.style.background = '#f8fafc')}
              onMouseOut={e => (e.currentTarget.style.background = 'white')}
              onClick={() => handleViewDetails(survey)}
            >
              {/* Household */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '34px', height: '34px', borderRadius: '8px', flexShrink: 0,
                  background: 'linear-gradient(135deg,#1B3A5C,#2A9D8F)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Home size={15} color="white" />
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1e293b', margin: 0 }}>
                    {survey.household.household_number || 'N/A'}
                  </p>
                  <p style={{ fontSize: '0.7rem', color: '#94a3b8', margin: 0 }}>
                    ID: {survey.id.slice(0, 8)}…
                  </p>
                </div>
              </div>

              {/* Staff / Hamlet */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem', color: '#374151', fontWeight: 500 }}>
                  <User2 size={12} color="#94a3b8" />
                  {survey.household.staff_name || '—'}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                  <MapPin size={11} color="#2A9D8F" />
                  {survey.household.hamlet_code || '—'}
                </div>
              </div>

              {/* Submitted at */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#374151' }}>
                  <CalendarDays size={12} color="#94a3b8" />
                  {formatDateDDMMYYYY(survey.lastSavedAt)}
                </div>
                <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '2px 0 0 16px' }}>
                  {new Date(survey.lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {/* Status */}
              {statusBadge(survey.household.economic_status)}

              {/* Members */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.85rem', color: '#374151' }}>
                <Users size={14} color="#94a3b8" />
                {survey.members.length}
              </div>

              {/* Survey date */}
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FileCheck2 size={12} color="#2A9D8F" />
                  {survey.household.date || '—'}
                </div>
              </div>

              {/* View button */}
              <button
                onClick={e => { e.stopPropagation(); handleViewDetails(survey); }}
                title="View details"
                style={{
                  background: 'rgba(42,157,143,0.1)', border: 'none', borderRadius: '8px',
                  width: '32px', height: '32px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', cursor: 'pointer', color: '#2A9D8F',
                  transition: 'all 150ms',
                }}
                onMouseOver={e => { e.currentTarget.style.background = '#2A9D8F'; e.currentTarget.style.color = 'white'; }}
                onMouseOut={e => { e.currentTarget.style.background = 'rgba(42,157,143,0.1)'; e.currentTarget.style.color = '#2A9D8F'; }}
              >
                <Eye size={15} />
              </button>
            </div>
          ))}

          {/* Pagination Footer */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 20px',
            background: '#f8fafc',
            borderTop: '1px solid #f1f5f9',
            fontSize: '0.8rem',
            color: '#64748b',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              Showing <span style={{ fontWeight: 600, color: '#1e293b' }}>{startIdx + 1}</span> to{' '}
              <span style={{ fontWeight: 600, color: '#1e293b' }}>{Math.min(endIdx, filtered.length)}</span> of{' '}
              <span style={{ fontWeight: 600, color: '#1e293b' }}>{filtered.length}</span> surveys
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={activePage === 1}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '6px',
                  border: '1.5px solid #e2e8f0', background: 'white',
                  color: activePage === 1 ? '#cbd5e1' : '#64748b',
                  cursor: activePage === 1 ? 'not-allowed' : 'pointer',
                  transition: 'all 150ms',
                }}
                onMouseOver={e => {
                  if (activePage !== 1) {
                    e.currentTarget.style.borderColor = '#2A9D8F';
                    e.currentTarget.style.color = '#2A9D8F';
                  }
                }}
                onMouseOut={e => {
                  if (activePage !== 1) {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                  }
                }}
              >
                <ChevronLeft size={16} />
              </button>
              
              {/* Page numbers */}
              {getPageNumbers().map((n, idx) => {
                if (n === '...') {
                  return (
                    <span
                      key={`ellipsis-${idx}`}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '32px', height: '32px', color: '#94a3b8',
                      }}
                    >
                      ...
                    </span>
                  );
                }
                return (
                  <button
                    key={n}
                    onClick={() => setCurrentPage(n as number)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      minWidth: '32px', height: '32px', borderRadius: '6px',
                      border: '1.5px solid',
                      borderColor: activePage === n ? '#2A9D8F' : '#e2e8f0',
                      background: activePage === n ? '#2A9D8F' : 'white',
                      color: activePage === n ? 'white' : '#64748b',
                      fontWeight: activePage === n ? 700 : 500,
                      cursor: 'pointer',
                      transition: 'all 150ms',
                      padding: '0 4px',
                    }}
                    onMouseOver={e => {
                      if (activePage !== n) {
                        e.currentTarget.style.borderColor = '#2A9D8F';
                        e.currentTarget.style.color = '#2A9D8F';
                      }
                    }}
                    onMouseOut={e => {
                      if (activePage !== n) {
                        e.currentTarget.style.borderColor = '#e2e8f0';
                        e.currentTarget.style.color = '#64748b';
                      }
                    }}
                  >
                    {n}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={activePage === totalPages}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: '32px', height: '32px', borderRadius: '6px',
                  border: '1.5px solid #e2e8f0', background: 'white',
                  color: activePage === totalPages ? '#cbd5e1' : '#64748b',
                  cursor: activePage === totalPages ? 'not-allowed' : 'pointer',
                  transition: 'all 150ms',
                }}
                onMouseOver={e => {
                  if (activePage !== totalPages) {
                    e.currentTarget.style.borderColor = '#2A9D8F';
                  e.currentTarget.style.color = '#2A9D8F';
                  }
                }}
                onMouseOut={e => {
                  if (activePage !== totalPages) {
                    e.currentTarget.style.borderColor = '#e2e8f0';
                    e.currentTarget.style.color = '#64748b';
                  }
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail panel */}
      {selectedSurvey && (
        <SurveyDetailPanel survey={selectedSurvey} onClose={() => setSelectedSurvey(null)} />
      )}

      {/* Loading Detail Overlay */}
      {loadingDetail && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 110,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(15,23,42,0.35)', backdropFilter: 'blur(5px)', gap: '16px'
        }}>
          <div className="animate-spin" style={{ width: '48px', height: '48px', borderRadius: '50%', border: '4px solid rgba(255,255,255,0.2)', borderTopColor: '#2A9D8F' }} />
          <p style={{ color: 'white', fontWeight: 600, fontSize: '0.9rem', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>Fetching survey details...</p>
        </div>
      )}
    </div>
  );
}

// ─── Overview Tab ───────────────────────────────────────────────────
function OverviewTab({ stats, loading, attendanceLogs = [] }: { stats: any, loading: boolean, attendanceLogs?: any[] }) {
  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [staffModalInitialTab, setStaffModalInitialTab] = useState<'staff' | 'events' | 'collectives' | 'attendance' | 'sea_members'>('staff');
  const [liveCounts, setLiveCounts] = useState({
    staffCount: 0,
    attendanceToday: 0,
    collectivesCount: 0,
    totalMeetings: 0,
    totalCcParticipants: 0,
    totalCcMembership: 0,
    seaMembersCount: 0,
    eventsCount: 0,
    eventReportsCount: 0,
    achievedPrograms: 0,
    achievedParticipants: 0,
  });

  const refreshOverviewCounts = async () => {
    try {
      const supabase = getSupabase() as any;
      const [
        { data: dbStaff },
        { data: dbCollectives },
        { data: dbSea },
        { data: dbEvents },
        { data: dbEventReports },
        { data: dbCcLogs },
        { data: dbAttendance },
      ] = await Promise.all([
        supabase.from('staff_details').select('id, name, email'),
        supabase.from('community_collectives').select('*'),
        supabase.from('sea_members_list').select('id'),
        supabase.from('events').select('id, achieved_programs, achieved_participants'),
        supabase.from('event_reports').select('id, achieved_participants'),
        supabase.from('cc_meetings_log').select('id, participants_added'),
        supabase.from('staff_attendance').select('email, login_time, logout_time'),
      ]);

      const sList = (dbStaff && dbStaff.length > 0) ? dbStaff : INITIAL_STAFF_DETAILS;
      const sCount = sList.filter((s: any) => !(s.name || '').toLowerCase().includes('regin mary')).length;

      const today = new Date().toISOString().split('T')[0];
      const attSet = new Set<string>();
      (dbAttendance || attendanceLogs || []).forEach((log: any) => {
        if (log.login_time && String(log.login_time).startsWith(today)) {
          attSet.add((log.email || log.staff_name || '').toLowerCase());
        }
      });

      const ccArr = (dbCollectives && dbCollectives.length > 0) ? dbCollectives : INITIAL_COLLECTIVES;
      const totalMeetings = dbCcLogs && dbCcLogs.length > 0
        ? dbCcLogs.length
        : ccArr.reduce((acc: number, c: any) => acc + (parseInt(c.meetings_conducted) || 0), 0);
      const totalCcParticipants = ccArr.reduce((acc: number, c: any) => acc + (parseInt(c.participants_count) || 0), 0);
      const totalCcMembership = ccArr.reduce((acc: number, c: any) => acc + (parseInt(c.membership_count) || 0), 0);

      const evArr = (dbEvents && dbEvents.length > 0) ? dbEvents : EVENT_DETAILS;
      const achievedPrograms = evArr.reduce((acc: number, e: any) => acc + (parseInt(e.achieved_programs ?? e.achievedPrograms) || 0), 0);
      const achievedParticipants = (dbEventReports || []).reduce((acc: number, r: any) => acc + (parseInt(r.achieved_participants) || 0), 0);

      setLiveCounts({
        staffCount: sCount,
        attendanceToday: attSet.size,
        collectivesCount: ccArr.length,
        totalMeetings,
        totalCcParticipants,
        totalCcMembership,
        seaMembersCount: (dbSea && dbSea.length > 0) ? dbSea.length : INITIAL_SEA_MEMBERS.length,
        eventsCount: evArr.length,
        eventReportsCount: (dbEventReports || []).length,
        achievedPrograms,
        achievedParticipants,
      });
    } catch (err) {
      console.warn("Overview counts fallback to localStorage:", err);
    }
  };

  useEffect(() => {
    refreshOverviewCounts();
  }, []);

  // Fallbacks from localStorage when liveCounts hasn't populated
  const localStaff = localStorage.getItem('care_portal_staff');
  const sList = localStaff ? JSON.parse(localStaff) : INITIAL_STAFF_DETAILS;
  const fallbackStaffCount = sList.filter((s: any) => !(s.name || '').toLowerCase().includes('regin mary')).length;
  const staffCount = liveCounts.staffCount || fallbackStaffCount;

  const activeAttendanceToday = liveCounts.attendanceToday || stats?.active_attendance_today || 0;

  const localCC = localStorage.getItem('care_portal_collectives');
  const ccList = localCC ? JSON.parse(localCC) : INITIAL_COLLECTIVES;
  const collectivesCount = liveCounts.collectivesCount || ccList.length;
  const totalMeetings = liveCounts.totalMeetings || stats?.total_meetings || ccList.reduce((acc: number, curr: any) => acc + (parseInt(curr.meetings_conducted) || 0), 0);
  const totalParticipants = liveCounts.totalCcParticipants || stats?.total_cc_participants || ccList.reduce((acc: number, curr: any) => acc + (parseInt(curr.participants_count) || 0), 0);
  const totalMembership = liveCounts.totalCcMembership || stats?.total_cc_membership || 0;

  const localSeaMembers = localStorage.getItem('care_sea_members');
  const seaList = localSeaMembers ? JSON.parse(localSeaMembers) : INITIAL_SEA_MEMBERS;
  const seaMembersCount = liveCounts.seaMembersCount || seaList.length;

  const hamletsCovered = stats?.hamlets_covered_count || 17;

  if (loading && !stats && staffCount === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <p style={{ color: '#64748b', fontSize: '0.88rem', fontWeight: 500 }}>Loading overview statistics...</p>
      </div>
    );
  }

  const statCards = [
    { label: 'Active Staff', value: staffCount.toString(), icon: Users, colorClass: 'purple', iconBg: 'linear-gradient(135deg,#8b5cf6,#a78bfa)', trend: `${hamletsCovered} hamlets covered`, clickable: true, tabId: 'staff' },
    { label: 'Staff Attendance', value: `Present: ${activeAttendanceToday} / ${staffCount}`, icon: Clock, colorClass: 'blue', iconBg: 'linear-gradient(135deg,#6366f1,#818cf8)', trend: 'Present Today', clickable: true, tabId: 'attendance' },
    { label: 'Community Collectives (CCs)', value: collectivesCount.toString(), icon: Compass, colorClass: 'amber', iconBg: 'linear-gradient(135deg,#f59e0b,#fbbf24)', trend: `${totalMeetings} Meetings · ${totalParticipants} Participants`, clickable: true, tabId: 'collectives' },
    { label: 'SEA Members', value: seaMembersCount.toString(), icon: User2, colorClass: 'teal', iconBg: 'linear-gradient(135deg,#14b8a6,#2dd4bf)', trend: 'Social Entitlement Animators', clickable: true, tabId: 'sea_members' },
    { label: 'Events and Achievements', value: liveCounts.eventReportsCount.toString(), icon: Award, colorClass: 'green', iconBg: 'linear-gradient(135deg,#10b981,#34d399)', trend: `${liveCounts.achievedPrograms} Achieved · Click for Report`, clickable: true, tabId: 'events' },
  ];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>OVERVIEW OF CARE DASHBOARD</h1>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>CARE Project Directory — Tamil Nadu Coastal Communities</p>
        </div>
        <button
          onClick={() => { setStaffModalInitialTab('staff'); setIsStaffModalOpen(true); }}
          className="btn-accent"
        >
          <LayoutDashboard size={17} /> Open CARE Directory
        </button>
      </div>

      <div className="stagger" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '28px' }}>
        {statCards.map(({ label, value, icon: Icon, colorClass, iconBg, trend, clickable, tabId }) => (
          <div
            key={label}
            className={`stat-card ${colorClass} animate-fade-in-up`}
            style={clickable ? { cursor: 'pointer', transition: 'transform 200ms ease, box-shadow 200ms ease' } : {}}
            onClick={clickable ? () => { setStaffModalInitialTab((tabId as any) || 'staff'); setIsStaffModalOpen(true); } : undefined}
            onMouseOver={clickable ? e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.08)'; } : undefined}
            onMouseOut={clickable ? e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; } : undefined}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                <Icon size={22} color="white" />
              </div>
              <TrendingUp size={14} color="#10b981" />
            </div>
            <p style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
            <p style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 4px', letterSpacing: '-0.03em', lineHeight: 1 }}>{value}</p>
            <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0 }}>{trend}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        <div
          className="chart-card"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={() => { setStaffModalInitialTab('collectives'); setIsStaffModalOpen(true); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              <span style={{ width: '6px', height: '22px', borderRadius: '3px', background: 'linear-gradient(#2A9D8F,#1B3A5C)', display: 'inline-block' }} />
              Community Collectives (CCs)
            </h2>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2A9D8F' }}>View CC Meetings &rarr;</span>
          </div>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '18px 0 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(42,157,143,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2A9D8F' }}>
                <Users size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Total Collectives</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{collectivesCount}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(27,58,92,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1B3A5C' }}>
                <CalendarDays size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Meetings Conducted</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{totalMeetings}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                <FileCheck2 size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Total Participants</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{totalParticipants}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                <Users size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Total Membership</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{totalMembership}</p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="chart-card"
          style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={() => { setStaffModalInitialTab('events'); setIsStaffModalOpen(true); }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="section-title" style={{ margin: 0 }}>
              <span style={{ width: '6px', height: '22px', borderRadius: '3px', background: 'linear-gradient(#10b981,#1B3A5C)', display: 'inline-block' }} />
              Events and Achievements
            </h2>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981' }}>Open Detailed Report &rarr;</span>
          </div>
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', padding: '18px 0 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
                <Award size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Event Categories</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{liveCounts.eventsCount || EVENT_DETAILS.length}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                <FileCheck2 size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Submitted Reports</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{liveCounts.eventReportsCount}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                <TrendingUp size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Programs Achieved</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{liveCounts.achievedPrograms}</p>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(139,92,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8b5cf6' }}>
                <Users size={18} />
              </div>
              <div>
                <p style={{ fontSize: '0.72rem', color: '#64748b', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Event Participants</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#1B3A5C', margin: '2px 0 0' }}>{liveCounts.achievedParticipants}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isStaffModalOpen && (
        <StaffDetailsModal
          onClose={() => { setIsStaffModalOpen(false); refreshOverviewCounts(); }}
          initialTab={staffModalInitialTab}
        />
      )}
    </div>
  );
}

// ─── Sub-Tab: LeaveRequestsTab ──────────────────────────────────────
function LeaveRequestsTab() {
  const { leaveRequests, approveLeaveRequest, rejectLeaveRequest, setLeaveRequests } = useLeaveRequestStore();
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [filterLeaveType, setFilterLeaveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [leaveMonth, setLeaveMonth] = useState<string>('all');
  const [leaveYear, setLeaveYear] = useState<string>(String(new Date().getFullYear()));

  // Note Modal state
  const [modalAction, setModalAction] = useState<{ id: string; type: 'approve' | 'reject'; staffName: string } | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const loadLeaves = async () => {
      try {
        const remoteLeaves = await fetchLeaveRequestsFromSupabase();
        if (remoteLeaves && remoteLeaves.length > 0) {
          setLeaveRequests(remoteLeaves);
        }
      } catch (err) {
        console.error("Failed to load leave requests:", err);
      }
    };
    loadLeaves();
  }, []);

  const allRequests = Object.values(leaveRequests).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const pendingCount = allRequests.filter(r => r.status === 'pending').length;
  const approvedCount = allRequests.filter(r => r.status === 'approved').length;
  const rejectedCount = allRequests.filter(r => r.status === 'rejected').length;

  const filteredRequests = allRequests.filter(r => {
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesType = filterLeaveType === 'all' || r.leaveType.toLowerCase().includes(filterLeaveType.toLowerCase());
    const q = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || r.staffEmail.toLowerCase().includes(q) || (r.staffName && r.staffName.toLowerCase().includes(q)) || r.leaveType.toLowerCase().includes(q) || r.reason.toLowerCase().includes(q);
    let matchesMonth = true;
    if (leaveMonth !== 'all') {
      const ld = new Date(r.startDate);
      if (ld.getMonth() !== parseInt(leaveMonth) || ld.getFullYear() !== parseInt(leaveYear)) matchesMonth = false;
    }
    return matchesStatus && matchesType && matchesSearch && matchesMonth;
  });

  const handleOpenActionModal = (id: string, type: 'approve' | 'reject', staffName: string) => {
    setModalAction({ id, type, staffName });
    setAdminNoteInput('');
  };

  const handleConfirmAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalAction) return;
    setProcessing(true);
    const { id, type } = modalAction;
    try {
      if (type === 'approve') {
        approveLeaveRequest(id, adminNoteInput.trim());
        await updateLeaveRequestStatusInSupabase(id, 'approved', adminNoteInput.trim());
      } else {
        rejectLeaveRequest(id, adminNoteInput.trim());
        await updateLeaveRequestStatusInSupabase(id, 'rejected', adminNoteInput.trim());
      }
      setModalAction(null);
    } catch (err) {
      console.error("Failed to update leave status:", err);
      alert("Failed to update leave status in database. Local state updated.");
      setModalAction(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header & Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#1B3A5C', margin: 0, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CalendarDays color="#2A9D8F" size={28} />
            Staff Leave Management
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
            Review, accept or decline staff leave applications with reasons
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {[
          { label: 'Total Requests', count: allRequests.length, color: '#1B3A5C', bg: '#e2e8f0', icon: CalendarDays },
          { label: 'Pending Approvals', count: pendingCount, color: '#b45309', bg: '#fef3c7', icon: Clock, highlight: pendingCount > 0 },
          { label: 'Approved Leaves', count: approvedCount, color: '#065f46', bg: '#d1fae5', icon: CheckCheck },
          { label: 'Declined', count: rejectedCount, color: '#991b1b', bg: '#fee2e2', icon: XCircle },
        ].map(({ label, count, color, bg, icon: Icon, highlight }) => (
          <div
            key={label}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '20px',
              border: highlight ? '2px solid #f59e0b' : '1px solid #e2e8f0',
              boxShadow: highlight ? '0 4px 20px rgba(245,158,11,0.2)' : '0 2px 12px rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', margin: 0, textTransform: 'uppercase' }}>{label}</p>
              <p style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', margin: '4px 0 0' }}>{count}</p>
            </div>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: bg, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="chart-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '8px 14px', minWidth: '260px', flex: 1 }}>
            <Search size={16} color="#64748b" />
            <input
              type="text"
              placeholder="Search by staff email, name or reason..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.85rem', width: '100%', color: '#0f172a' }}
            />
          </div>
          <select value={filterLeaveType} onChange={(e) => setFilterLeaveType(e.target.value)} style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.85rem', color: '#0f172a', background: 'white' }}>
            <option value="all">All Categories</option>
            <option value="Casual Leave">Casual Leave (CL)</option>
            <option value="Loss of Pay">Loss of Pay (LOP)</option>
          </select>
          <select value={leaveMonth} onChange={(e) => setLeaveMonth(e.target.value)} style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.85rem', color: '#0f172a', background: 'white' }}>
            <option value="all">All Months</option>
            {Array.from({length: 12}).map((_, i) => <option key={i} value={i}>{new Date(0, i).toLocaleString('en', {month: 'short'})}</option>)}
          </select>
          <select value={leaveYear} onChange={(e) => setLeaveYear(e.target.value)} style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.85rem', color: '#0f172a', background: 'white' }}>
            {[2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '6px', background: '#f1f5f9', borderRadius: '10px', padding: '4px' }}>
          {([
            { id: 'all', label: 'All Requests' }, 
            { id: 'pending', label: 'Pending' }, 
            { id: 'approved', label: 'Approved' }, 
            { id: 'rejected', label: 'Declined' }
          ] as const).map(st => (
            <button
              key={st.id}
              onClick={() => setFilterStatus(st.id as any)}
              style={{
                border: 'none',
                borderRadius: '8px',
                padding: '6px 14px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: filterStatus === st.id ? '#1B3A5C' : 'transparent',
                color: filterStatus === st.id ? 'white' : '#64748b',
                transition: 'all 150ms'
              }}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leave Requests Cards List */}
      <div className="chart-card" style={{ padding: '24px' }}>
        {filteredRequests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0' }}>
            <CalendarDays size={44} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>No leave requests found</p>
            <p style={{ color: '#94a3b8', fontSize: '0.8rem', margin: '4px 0 0' }}>
              {filterStatus !== 'all' ? `No ${filterStatus} leave requests at this time.` : 'Staff members have not submitted leave applications yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredRequests.map(req => {
              const start = new Date(req.startDate);
              const end = new Date(req.endDate);
              const diffTime = Math.abs(end.getTime() - start.getTime());
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

              return (
                <div
                  key={req.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '14px',
                    padding: '20px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'linear-gradient(135deg, #2A9D8F, #1B3A5C)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem' }}>
                        {(req.staffName?.[0] || req.staffEmail[0]).toUpperCase()}
                      </div>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, color: '#0f172a' }}>
                          {req.staffName || req.staffEmail.split('@')[0].toUpperCase()}
                        </h4>
                        <p style={{ margin: '2px 0 0', fontSize: '0.78rem', color: '#64748b' }}>
                          {req.staffEmail}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ background: '#e2e8f0', color: '#334155', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px' }}>
                        {req.leaveType}
                      </span>

                      {req.status === 'pending' && (
                        <span style={{ background: '#fef3c7', color: '#92400e', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800, padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Clock size={13} /> Pending Review
                        </span>
                      )}
                      {req.status === 'approved' && (
                        <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800, padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <CheckCheck size={13} /> Approved
                        </span>
                      )}
                      {req.status === 'rejected' && (
                        <span style={{ background: '#fee2e2', color: '#991b1b', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 800, padding: '4px 12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <XCircle size={13} /> Declined
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', background: 'white', padding: '14px', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                    <div>
                      <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Leave Period</p>
                      <p style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1B3A5C', margin: '2px 0 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} color="#2A9D8F" />
                        {req.startDate} &rarr; {req.endDate} ({diffDays} {diffDays === 1 ? 'day' : 'days'})
                      </p>
                    </div>

                    <div>
                      <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0, fontWeight: 700, textTransform: 'uppercase' }}>Requested On</p>
                      <p style={{ fontSize: '0.82rem', color: '#475569', margin: '2px 0 0' }}>
                        {new Date(req.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#475569', margin: '0 0 4px' }}>Reason for Leave:</p>
                    <p style={{ fontSize: '0.85rem', color: '#0f172a', margin: 0, background: 'white', padding: '12px 14px', borderRadius: '10px', border: '1px dashed #cbd5e1', lineHeight: 1.4 }}>
                      "{req.reason}"
                    </p>
                  </div>

                  {req.adminNote && (
                    <div style={{ background: req.status === 'approved' ? '#f0fdf4' : '#fef2f2', border: `1px solid ${req.status === 'approved' ? '#bbf7d0' : '#fecaca'}`, borderRadius: '10px', padding: '10px 14px', fontSize: '0.8rem', color: req.status === 'approved' ? '#166534' : '#991b1b' }}>
                      <strong>Admin Feedback Note:</strong> {req.adminNote}
                    </div>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '14px', marginTop: 'auto', borderTop: '1px solid #e2e8f0' }}>
                    {req.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleOpenActionModal(req.id, 'reject', req.staffName || req.staffEmail)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca',
                            borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                            transition: 'all 150ms'
                          }}
                        >
                          <XCircle size={15} /> Decline Request
                        </button>

                        <button
                          onClick={() => handleOpenActionModal(req.id, 'approve', req.staffName || req.staffEmail)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '6px',
                            background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none',
                            borderRadius: '8px', padding: '8px 18px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                            boxShadow: '0 2px 10px rgba(16,185,129,0.3)', transition: 'all 150ms'
                          }}
                        >
                          <CheckCheck size={15} /> Approve
                        </button>
                      </>
                    )}
                    <button
                      onClick={async () => {
                        if (window.confirm('Are you sure you want to completely delete this leave request?')) {
                           const s = getSupabase() as any;
                           await s.from('leave_requests').delete().eq('id', req.id);
                           const remoteLeaves = await fetchLeaveRequestsFromSupabase();
                           setLeaveRequests(remoteLeaves);
                        }
                      }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        background: 'transparent', color: '#ef4444', border: '1px solid #fecaca',
                        borderRadius: '8px', padding: '8px 16px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                        transition: 'all 150ms'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Action (Approve / Reject) Modal */}
      {modalAction && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ background: 'white', borderRadius: '20px', padding: '28px', maxWidth: '460px', width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.2)', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: modalAction.type === 'approve' ? '#065f46' : '#991b1b' }}>
                {modalAction.type === 'approve' ? 'Accept Leave Request' : 'Decline Leave Request'}
              </h3>
              <button onClick={() => setModalAction(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0 0 16px' }}>
              You are about to {modalAction.type === 'approve' ? 'approve' : 'decline'} the leave request for <strong>{modalAction.staffName}</strong>.
            </p>

            <form onSubmit={handleConfirmAction} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Admin Note / Remarks (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder={modalAction.type === 'approve' ? 'Add approval note (e.g. Approved. Duty covered by Suganya)' : 'Add reason for declining request...'}
                  value={adminNoteInput}
                  onChange={e => setAdminNoteInput(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.85rem', outline: 'none', background: '#f8fafc', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setModalAction(null)}
                  style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  style={{
                    padding: '9px 20px', borderRadius: '10px', border: 'none',
                    background: modalAction.type === 'approve' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                    color: 'white', fontWeight: 700, fontSize: '0.82rem', cursor: processing ? 'not-allowed' : 'pointer', opacity: processing ? 0.7 : 1
                  }}
                >
                  {processing ? 'Saving...' : modalAction.type === 'approve' ? 'Confirm Approval' : 'Confirm Decline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────

function EditAttendanceModal({ attendance, onClose, onSave }: { attendance: any, onClose: () => void, onSave: (data: any) => void }) {
  // Convert standard time like "09:00 AM" or "09:00" to "HH:mm" if needed, 
  // but it seems they are already "HH:mm" from toLocaleTimeString or we can just let user type.
  // Actually, type="time" expects "HH:mm". Let's convert to 24hr format if it has AM/PM
  const parseTime = (t: string) => {
    if (!t) return '';
    if (t.includes('AM') || t.includes('PM')) {
      const match = t.match(/(\d+):(\d+)\s?(AM|PM)/i);
      if (match) {
        let h = parseInt(match[1]);
        const m = match[2];
        const ampm = match[3].toUpperCase();
        if (ampm === 'PM' && h < 12) h += 12;
        if (ampm === 'AM' && h === 12) h = 0;
        return `${h.toString().padStart(2, '0')}:${m}`;
      }
    }
    return t.substring(0, 5);
  };
  
  const [inTime, setInTime] = useState(parseTime(attendance.in) || '');
  const [outTime, setOutTime] = useState(parseTime(attendance.out) || '');
  const [status, setStatus] = useState<'Present' | 'Absent'>(attendance.in ? 'Present' : 'Absent');

  return (
    <div onClick={(e) => { e.stopPropagation(); onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)', padding: '20px' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: 'white', borderRadius: '24px', padding: '32px', width: '100%', maxWidth: '400px' }}>
        <h3 style={{ margin: '0 0 20px', fontSize: '1.25rem', color: '#1B3A5C', fontWeight: 800 }}>Edit Attendance ({attendance.name})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Status</label>
            <div style={{ display: 'flex', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', color: '#334155' }}>
                <input type="radio" checked={status === 'Present'} onChange={() => setStatus('Present')} style={{ accentColor: '#1B3A5C' }} /> Present
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem', color: '#334155' }}>
                <input type="radio" checked={status === 'Absent'} onChange={() => setStatus('Absent')} style={{ accentColor: '#1B3A5C' }} /> Absent
              </label>
            </div>
          </div>
          {status === 'Present' && (
            <>
              <div><label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>In Time</label><input type="time" value={inTime} onChange={e => setInTime(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} /></div>
              <div><label style={{ display: 'block', marginBottom: '8px', fontSize: '0.85rem', fontWeight: 700, color: '#475569' }}>Out Time</label><input type="time" value={outTime} onChange={e => setOutTime(e.target.value)} style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #cbd5e1', borderRadius: '8px', outline: 'none' }} /></div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
          <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', color: '#475569', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button onClick={() => onSave({ ...attendance, in: inTime, out: outTime, status })} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', background: '#1B3A5C', color: 'white', fontWeight: 600, cursor: 'pointer' }}>Save</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, signOut } = useAuthStore();
  const { drafts } = useDraftStore();
  const { leaveRequests, setLeaveRequests } = useLeaveRequestStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'leaves'>('overview');
  const [remoteSurveys, setRemoteSurveys] = useState<DraftSurvey[]>([]);
  const [dashboardStats, setDashboardStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchAdminSurveys()
      .then(data => setRemoteSurveys(data))
      .catch(err => {
        console.warn("Failed to fetch from Supabase. Falling back to local.", err);
        setRemoteSurveys(Object.values(drafts).filter(d => d.status === 'synced'));
      });
  }, [drafts]);

  useEffect(() => {
    setLoadingStats(true);
    fetchDashboardStats()
      .then(data => setDashboardStats(data))
      .catch(err => {
        console.error("Failed to fetch dashboard stats:", err);
      })
      .finally(() => {
        setLoadingStats(false);
      });
  }, [drafts]);

  useEffect(() => {
    fetchLeaveRequestsFromSupabase()
      .then(data => {
        if (data && data.length > 0) {
          setLeaveRequests(data);
        }
      })
      .catch(err => console.warn("Failed to fetch leave requests for admin:", err));
  }, []);

  const submittedSurveys = remoteSurveys.length > 0 ? remoteSurveys : Object.values(drafts).filter(d => d.status === 'synced');
  const submittedCount = submittedSurveys.length;
  const { requests } = useEditRequestStore();
  const pendingRequestCount = Object.values(requests).filter(r => r.status === 'pending').length;
  const pendingLeaveCount = Object.values(leaveRequests).filter(r => r.status === 'pending').length;

  const handleSignOut = async () => { 
    try {
      const supabase = getSupabase() as any;
      await supabase.auth.signOut();
    } catch(err) { console.error(err); }
    signOut(); 
    navigate('/login'); 
  };

  const exportData = async (filterType: 'weekly' | 'monthly' | 'all') => {
    try {
      setExporting(true);
      const fullSurveys = await fetchAllSurveysForExport(filterType);
      generateCareExcel(fullSurveys, filterType);
    } catch(err) {
      console.error(err);
      alert('Failed to fetch data for export.');
    } finally {
      setExporting(false);
    }
  };

  
  // Leave Request Polling for Notification
  const [toastNotification, setToastNotification] = useState<{message: string, visible: boolean}>({message: '', visible: false});
  const prevPendingLeaves = useRef<number>(0);

  useEffect(() => {
    // Initial fetch handled above, now set up polling
    const interval = setInterval(async () => {
      try {
        const data = await fetchLeaveRequestsFromSupabase();
        if (data && data.length > 0) {
          setLeaveRequests(data);
          const currentPending = data.filter((r: any) => r.status === 'pending').length;
          if (currentPending > prevPendingLeaves.current && prevPendingLeaves.current !== 0) {
            // Show toast
            setToastNotification({ message: 'New Leave Request Received!', visible: true });
            setTimeout(() => setToastNotification({ message: '', visible: false }), 5000);
          }
          prevPendingLeaves.current = currentPending;
        }
      } catch (err) {
        console.warn("Leave polling error:", err);
      }
    }, 15000); // Check every 15 seconds

    return () => clearInterval(interval);
  }, []);

  const TABS: Array<{ id: 'overview' | 'requests' | 'leaves', label: string, icon: any, badge?: number }> = [
    { id: 'overview',    label: 'Overview',           icon: LayoutDashboard },
    { id: 'requests',    label: 'Edit Requests',       icon: Bell,            badge: pendingRequestCount },
    { id: 'leaves',      label: 'Leave Requests',      icon: CalendarDays,    badge: pendingLeaveCount },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f0f4f8' }}>

      {/* Navbar */}
      <nav className="navbar-glass">
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src="/logo.jpeg" alt="Logo" style={{ height: '36px', width: 'auto', borderRadius: '50%', background: 'white', padding: '2px', border: '2px solid rgba(42,157,143,0.5)' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'white', letterSpacing: '-0.01em', lineHeight: 1.1 }}>PRO-VISION CARE</div>
              <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.55)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Admin Portal</div>
            </div>
          </div>

          {/* Tab navigation — inside navbar */}
          <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '4px' }}>
            {TABS.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                id={`admin-tab-${id}`}
                onClick={() => setActiveTab(id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '7px 14px', borderRadius: '8px', border: 'none',
                  background: activeTab === id ? 'rgba(255,255,255,0.18)' : 'transparent',
                  color: activeTab === id ? 'white' : 'rgba(255,255,255,0.6)',
                  fontWeight: activeTab === id ? 700 : 500,
                  fontSize: '0.82rem', cursor: 'pointer',
                  transition: 'all 200ms ease', fontFamily: 'inherit',
                  position: 'relative',
                }}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
                {badge != null && badge > 0 && (
                  <span style={{
                    background: id === 'leaves' ? '#f59e0b' : '#2A9D8F', color: 'white',
                    borderRadius: '999px', fontSize: '0.65rem', fontWeight: 800,
                    padding: '0 6px', minWidth: '18px', height: '18px',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', padding: '5px 14px 5px 5px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'linear-gradient(135deg,#2A9D8F,#1B3A5C)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'white' }}>
                {user?.email?.[0]?.toUpperCase() ?? 'A'}
              </div>
              <span style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.85)', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} className="hidden sm:inline">
                {user?.email}
              </span>
            </div>
            <button
              id="admin-signout"
              onClick={handleSignOut}
              title="Sign out"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '50%', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white', transition: 'all 220ms ease' }}
              onMouseOver={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.18)')}
              onMouseOut={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.08)')}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
        {activeTab === 'overview'    && <OverviewTab stats={dashboardStats} loading={loadingStats} attendanceLogs={[]} />}
        {activeTab === 'requests'    && <EditRequestsTab />}
        {activeTab === 'leaves'      && <LeaveRequestsTab />}
      </main>

      {/* Toast Notification */}
      {toastNotification.visible && (
        <div style={{
          position: 'fixed', bottom: '20px', right: '20px', backgroundColor: '#10b981', color: 'white',
          padding: '12px 20px', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          zIndex: 9999, fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px',
          animation: 'fadeIn 0.3s'
        }}>
          <Bell size={18} />
          {toastNotification.message}
        </div>
      )}
    

</div>
  );
}


