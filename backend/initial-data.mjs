// Illustrative starting records for a new database.
import { foundationProjects, foundationCampaigns } from './initiatives.mjs';

export default {
  initiativeCatalogueVersion: 1,
  campaigns: foundationCampaigns,
  "members": [
    {
      "id": "SSF-M-2026-001",
      "name": "Ananya Sharma",
      "email": "ananya.sharma@example.org",
      "phone": "",
      "role": "Coordinator",
      "joined": "2026-01-12",
      "validity": "2027-01-11",
      "status": "Active",
      "department": "Education"
    },
    {
      "id": "SSF-M-2026-002",
      "name": "Rohan Mehta",
      "email": "rohan.mehta@example.org",
      "phone": "",
      "role": "Member",
      "joined": "2026-02-04",
      "validity": "2027-02-03",
      "status": "Active",
      "department": "Community Outreach"
    },
    {
      "id": "SSF-M-2026-003",
      "name": "Priya Nair",
      "email": "priya.nair@example.org",
      "phone": "",
      "role": "Manager",
      "joined": "2026-01-08",
      "validity": "2027-01-07",
      "status": "Active",
      "department": "Operations"
    },
    {
      "id": "SSF-M-2026-004",
      "name": "Arjun Verma",
      "email": "arjun.verma@example.org",
      "phone": "",
      "role": "Member",
      "joined": "2026-05-18",
      "validity": "2027-05-17",
      "status": "Active",
      "department": "Environment"
    },
    {
      "id": "SSF-M-2026-005",
      "name": "Neha Joshi",
      "email": "neha.joshi@example.org",
      "phone": "",
      "role": "Coordinator",
      "joined": "2026-03-21",
      "validity": "2027-03-20",
      "status": "Active",
      "department": "Healthcare"
    },
    {
      "id": "SSF-M-2026-006",
      "name": "Kabir Singh",
      "email": "kabir.singh@example.org",
      "phone": "",
      "role": "Member",
      "joined": "2026-01-02",
      "validity": "2026-11-01",
      "status": "Expiring",
      "department": "Community Outreach"
    },
    {
      "id": "SSF-M-2026-007",
      "name": "Meera Iyer",
      "email": "meera.iyer@example.org",
      "phone": "",
      "role": "Member",
      "joined": "2026-10-22",
      "validity": "2027-10-21",
      "status": "Pending",
      "department": "Women Empowerment"
    },
    {
      "id": "SSF-M-2026-008",
      "name": "Vikram Rao",
      "email": "vikram.rao@example.org",
      "phone": "",
      "role": "Member",
      "joined": "2026-04-15",
      "validity": "2027-04-14",
      "status": "Blocked",
      "department": "Community Outreach"
    }
  ],
  "donors": [
    {
      "id": "SSF-D-001",
      "name": "Arnav Singla",
      "email": "arnav.singla@example.org",
      "phone": ""
    },
    {
      "id": "SSF-D-002",
      "name": "Ishita Gupta",
      "email": "ishita.gupta@example.org",
      "phone": ""
    },
    {
      "id": "SSF-D-003",
      "name": "Sanjay Malhotra",
      "email": "sanjay.malhotra@example.org",
      "phone": ""
    },
    {
      "id": "SSF-D-004",
      "name": "Diya Kapoor",
      "email": "diya.kapoor@example.org",
      "phone": ""
    },
    {
      "id": "SSF-D-005",
      "name": "Rahul Desai",
      "email": "rahul.desai@example.org",
      "phone": ""
    },
    {
      "id": "SSF-D-006",
      "name": "Kavya Reddy",
      "email": "kavya.reddy@example.org",
      "phone": ""
    }
  ],
  "donations": [
    {
      "id": "SSF-R-2026-008",
      "name": "Arnav Singla",
      "email": "arnav.singla@example.org",
      "amount": 15000,
      "project": "Shiksha Setu",
      "method": "UPI",
      "date": "2026-10-24",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-007",
      "name": "Ishita Gupta",
      "email": "ishita.gupta@example.org",
      "amount": 10000,
      "project": "Swasthya Saathi",
      "method": "Bank transfer",
      "date": "2026-10-23",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-006",
      "name": "Sanjay Malhotra",
      "email": "sanjay.malhotra@example.org",
      "amount": 25000,
      "project": "Nayi Disha",
      "method": "Bank transfer",
      "date": "2026-10-22",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-005",
      "name": "Diya Kapoor",
      "email": "diya.kapoor@example.org",
      "amount": 5000,
      "project": "Hariyali",
      "method": "UPI",
      "date": "2026-10-21",
      "status": "Pending",
      "demo": true
    },
    {
      "id": "SSF-R-2026-004",
      "name": "Rahul Desai",
      "email": "rahul.desai@example.org",
      "amount": 7500,
      "project": "Shiksha Setu",
      "method": "Cash",
      "date": "2026-09-18",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-003",
      "name": "Kavya Reddy",
      "email": "kavya.reddy@example.org",
      "amount": 12000,
      "project": "Swasthya Saathi",
      "method": "UPI",
      "date": "2026-08-12",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-002",
      "name": "Arnav Singla",
      "email": "arnav.singla@example.org",
      "amount": 20000,
      "project": "Nayi Disha",
      "method": "Bank transfer",
      "date": "2026-07-14",
      "status": "Completed",
      "demo": true
    },
    {
      "id": "SSF-R-2026-001",
      "name": "Ishita Gupta",
      "email": "ishita.gupta@example.org",
      "amount": 8000,
      "project": "Hariyali",
      "method": "UPI",
      "date": "2026-06-09",
      "status": "Completed",
      "demo": true
    }
  ],
  "volunteers": [
    {
      "id": "SSF-V-2026-001",
      "name": "Aditi Kulkarni",
      "email": "aditi.kulkarni@example.org",
      "phone": "",
      "skills": "Teaching, Hindi, Mathematics",
      "department": "Education",
      "status": "Active",
      "joined": "2026-02-11",
      "hours": 86
    },
    {
      "id": "SSF-V-2026-002",
      "name": "Dev Shah",
      "email": "dev.shah@example.org",
      "phone": "",
      "skills": "First aid, Community outreach",
      "department": "Healthcare",
      "status": "Active",
      "joined": "2026-03-04",
      "hours": 64
    },
    {
      "id": "SSF-V-2026-003",
      "name": "Sana Khan",
      "email": "sana.khan@example.org",
      "phone": "",
      "skills": "Design, Digital literacy",
      "department": "Women Empowerment",
      "status": "Active",
      "joined": "2026-04-16",
      "hours": 72
    },
    {
      "id": "SSF-V-2026-004",
      "name": "Nikhil Sethi",
      "email": "nikhil.sethi@example.org",
      "phone": "",
      "skills": "Event coordination, Photography",
      "department": "Community Outreach",
      "status": "Active",
      "joined": "2026-05-08",
      "hours": 48
    },
    {
      "id": "SSF-V-2026-005",
      "name": "Tara Menon",
      "email": "tara.menon@example.org",
      "phone": "",
      "skills": "Gardening, Environmental education",
      "department": "Environment",
      "status": "Active",
      "joined": "2026-06-20",
      "hours": 36
    },
    {
      "id": "SSF-V-2026-006",
      "name": "Yash Agrawal",
      "email": "yash.agrawal@example.org",
      "phone": "",
      "skills": "Data entry, Logistics",
      "department": "Operations",
      "status": "Pending",
      "joined": "2026-10-23",
      "hours": 0
    }
  ],
  "projects": [
    ...foundationProjects,
    {
      "id": "SSF-P-001",
      "sample": true,
      "name": "Shiksha Setu",
      "category": "Education",
      "budget": 300000,
      "spent": 186000,
      "raised": 245000,
      "beneficiaries": 120,
      "progress": 68,
      "status": "Active",
      "location": "Community learning centres",
      "description": "An illustrative learning initiative that brings books, digital skills and after-school support to children.",
      "image": "./assets/photo-1503676260728-1c00da094a0b.jpg",
      "lead": "Ananya Sharma",
      "startDate": "2026-04-01",
      "endDate": "2027-03-31"
    },
    {
      "id": "SSF-P-002",
      "sample": true,
      "name": "Swasthya Saathi",
      "category": "Healthcare",
      "budget": 250000,
      "spent": 142500,
      "raised": 195000,
      "beneficiaries": 240,
      "progress": 57,
      "status": "Active",
      "location": "Neighbourhood health camps",
      "description": "A sample community health programme focused on preventive care, health awareness and accessible screening.",
      "image": "./assets/photo-1576091160399-112ba8d25d1d.jpg",
      "lead": "Neha Joshi",
      "startDate": "2026-05-01",
      "endDate": "2027-02-28"
    },
    {
      "id": "SSF-P-003",
      "sample": true,
      "name": "Nayi Disha",
      "category": "Women Empowerment",
      "budget": 200000,
      "spent": 94000,
      "raised": 148000,
      "beneficiaries": 65,
      "progress": 47,
      "status": "Active",
      "location": "Community skills workshops",
      "description": "An illustrative skills and livelihood programme supporting women through digital literacy and practical training.",
      "image": "./assets/photo-1521737711867-e3b97375f902.jpg",
      "lead": "Priya Nair",
      "startDate": "2026-06-01",
      "endDate": "2027-03-31"
    },
    {
      "id": "SSF-P-004",
      "sample": true,
      "name": "Hariyali",
      "category": "Environment",
      "budget": 150000,
      "spent": 112500,
      "raised": 132000,
      "beneficiaries": 350,
      "progress": 75,
      "status": "Active",
      "location": "Neighbourhood green spaces",
      "description": "A sample greening programme combining tree planting, local stewardship and environmental learning.",
      "image": "./assets/photo-1416879595882-3373a0480b5b.jpg",
      "lead": "Arjun Verma",
      "startDate": "2026-07-01",
      "endDate": "2027-06-30"
    }
  ],
  "staff": [
    {
      "id": "SSF-E-001",
      "name": "Priya Nair",
      "email": "priya.nair@example.org",
      "phone": "",
      "role": "Operations Manager",
      "department": "Operations",
      "joined": "2026-01-08",
      "salary": 35000,
      "status": "Active"
    },
    {
      "id": "SSF-E-002",
      "name": "Ananya Sharma",
      "email": "ananya.sharma@example.org",
      "phone": "",
      "role": "Programme Coordinator",
      "department": "Education",
      "joined": "2026-01-12",
      "salary": 28000,
      "status": "Active"
    },
    {
      "id": "SSF-E-003",
      "name": "Neha Joshi",
      "email": "neha.joshi@example.org",
      "phone": "",
      "role": "Health Coordinator",
      "department": "Healthcare",
      "joined": "2026-03-21",
      "salary": 28000,
      "status": "Active"
    },
    {
      "id": "SSF-E-004",
      "name": "Farhan Ali",
      "email": "farhan.ali@example.org",
      "phone": "",
      "role": "Accounts Assistant",
      "department": "Finance",
      "joined": "2026-05-05",
      "salary": 22000,
      "status": "Active"
    }
  ],
  "expenses": [
    {
      "id": "SSF-EX-006",
      "title": "Learning kits and notebooks",
      "amount": 18000,
      "project": "Shiksha Setu",
      "category": "Programme supplies",
      "vendor": "Sample Learning Supplies",
      "date": "2026-10-24",
      "method": "Bank transfer",
      "status": "Paid"
    },
    {
      "id": "SSF-EX-005",
      "title": "Community health camp supplies",
      "amount": 12500,
      "project": "Swasthya Saathi",
      "category": "Medical supplies",
      "vendor": "Sample Health Supplies",
      "date": "2026-10-22",
      "method": "Bank transfer",
      "status": "Paid"
    },
    {
      "id": "SSF-EX-004",
      "title": "Workshop materials",
      "amount": 8000,
      "project": "Nayi Disha",
      "category": "Programme supplies",
      "vendor": "Sample Skills Collective",
      "date": "2026-10-19",
      "method": "UPI",
      "status": "Paid"
    },
    {
      "id": "SSF-EX-003",
      "title": "Saplings and garden tools",
      "amount": 6500,
      "project": "Hariyali",
      "category": "Programme supplies",
      "vendor": "Sample Green Nursery",
      "date": "2026-10-17",
      "method": "UPI",
      "status": "Paid"
    },
    {
      "id": "SSF-EX-002",
      "title": "Community centre rent",
      "amount": 15000,
      "project": "General fund",
      "category": "Administration",
      "vendor": "Sample Community Centre",
      "date": "2026-10-05",
      "method": "Bank transfer",
      "status": "Paid"
    },
    {
      "id": "SSF-EX-001",
      "title": "Event printing and signage",
      "amount": 4200,
      "project": "General fund",
      "category": "Events",
      "vendor": "Sample Print Studio",
      "date": "2026-10-23",
      "method": "Cash",
      "status": "Pending"
    }
  ],
  "events": [
    {
      "id": "SSF-EVT-001",
      "sample": true,
      "name": "Community Learning Day",
      "date": "2026-11-08",
      "time": "10:00",
      "location": "Community learning centre",
      "capacity": 100,
      "registered": 68,
      "target": 50000,
      "raised": 32500,
      "description": "An illustrative day of reading, creative activities and learning for children and volunteers.",
      "status": "Upcoming"
    },
    {
      "id": "SSF-EVT-002",
      "sample": true,
      "name": "Health & Wellness Camp",
      "date": "2026-11-15",
      "time": "09:00",
      "location": "Community health centre",
      "capacity": 150,
      "registered": 94,
      "target": 75000,
      "raised": 48000,
      "description": "A sample community event with preventive health awareness and wellbeing activities.",
      "status": "Upcoming"
    },
    {
      "id": "SSF-EVT-003",
      "sample": true,
      "name": "Plant a Greener Tomorrow",
      "date": "2026-11-22",
      "time": "07:30",
      "location": "Neighbourhood green space",
      "capacity": 80,
      "registered": 43,
      "target": 30000,
      "raised": 18500,
      "description": "An illustrative volunteer tree-planting morning with a conversation about caring for shared green spaces.",
      "status": "Upcoming"
    }
  ],
  "applications": [
    {
      "id": "SSF-APP-001",
      "name": "Meera Iyer",
      "email": "meera.iyer@example.org",
      "type": "Member",
      "date": "2026-10-22",
      "status": "Pending"
    },
    {
      "id": "SSF-APP-002",
      "name": "Yash Agrawal",
      "email": "yash.agrawal@example.org",
      "type": "Volunteer",
      "date": "2026-10-23",
      "status": "Pending"
    },
    {
      "id": "SSF-APP-003",
      "name": "Riya Bansal",
      "email": "riya.bansal@example.org",
      "type": "Member",
      "date": "2026-10-24",
      "status": "Pending"
    },
    {
      "id": "SSF-APP-004",
      "name": "Aditya Bose",
      "email": "aditya.bose@example.org",
      "type": "Volunteer",
      "date": "2026-10-25",
      "status": "Pending"
    }
  ],
  "attendance": [
    {
      "id": "SSF-ATT-001",
      "personId": "SSF-V-2026-001",
      "name": "Aditi Kulkarni",
      "date": "2026-10-24",
      "status": "Present",
      "hours": 4
    },
    {
      "id": "SSF-ATT-002",
      "personId": "SSF-E-002",
      "name": "Ananya Sharma",
      "date": "2026-10-24",
      "status": "Present",
      "hours": 8
    }
  ],
  "notices": [
    {
      "id": "SSF-N-003",
      "title": "November volunteer orientation",
      "body": "Sample notice: New volunteers can join the orientation on 2 November to meet their programme coordinators and plan their first activity.",
      "audience": "Volunteers",
      "date": "2026-10-24",
      "status": "Published locally"
    },
    {
      "id": "SSF-N-002",
      "title": "Membership renewal reminder",
      "body": "Sample notice: Please review your membership validity and submit a renewal request before the expiry date shown in your profile.",
      "audience": "Members",
      "date": "2026-10-23",
      "status": "Published locally"
    },
    {
      "id": "SSF-N-001",
      "title": "Welcome to the foundation workspace",
      "body": "This is an illustrative notice. Use this workspace to explore member records, programmes, donations and foundation updates.",
      "audience": "Everyone",
      "date": "2026-10-20",
      "status": "Published locally"
    }
  ],
  "messages": [
    {
      "id": "SSF-MSG-001",
      "name": "Riya Bansal",
      "email": "riya.bansal@example.org",
      "subject": "Membership enquiry",
      "body": "Sample enquiry: I would like to learn about membership and opportunities to contribute to the education programme.",
      "date": "2026-10-24",
      "status": "New"
    },
    {
      "id": "SSF-MSG-002",
      "name": "Aditya Bose",
      "email": "aditya.bose@example.org",
      "subject": "Weekend volunteering",
      "body": "Sample enquiry: Are there weekend opportunities to support the environment programme?",
      "date": "2026-10-25",
      "status": "New"
    }
  ],
  "tasks": [
    {
      "id": "SSF-T-001",
      "title": "Prepare November learning kits",
      "assignee": "Ananya Sharma",
      "project": "Shiksha Setu",
      "due": "2026-11-02",
      "status": "In progress"
    },
    {
      "id": "SSF-T-002",
      "title": "Confirm health camp volunteers",
      "assignee": "Neha Joshi",
      "project": "Swasthya Saathi",
      "due": "2026-11-05",
      "status": "To do"
    },
    {
      "id": "SSF-T-003",
      "title": "Review monthly programme expenses",
      "assignee": "Priya Nair",
      "project": "General fund",
      "due": "2026-10-30",
      "status": "To do"
    },
    {
      "id": "SSF-T-004",
      "title": "Complete sapling inventory",
      "assignee": "Arjun Verma",
      "project": "Hariyali",
      "due": "2026-10-24",
      "status": "Done"
    }
  ],
  "news": [
    {
      "id": "SSF-NEWS-001",
      "title": "Small steps, stronger communities",
      "body": "Illustrative story: See how a community learning initiative can bring volunteers, families and local learners together around a shared purpose.",
      "date": "2026-10-20",
      "status": "Published"
    },
    {
      "id": "SSF-NEWS-002",
      "title": "Growing a culture of care",
      "body": "Illustrative story: Explore the connection between community wellbeing, skill-building and caring for the environment.",
      "date": "2026-10-15",
      "status": "Published"
    }
  ],
  "logs": [
    {
      "id": "SSF-LOG-003",
      "action": "Sample workspace initialized",
      "date": "2026-10-25T09:00:00+05:30",
      "actor": "Demo administrator"
    },
    {
      "id": "SSF-LOG-002",
      "action": "Sample project update: Shiksha Setu",
      "date": "2026-10-24T16:00:00+05:30",
      "actor": "Demo administrator"
    },
    {
      "id": "SSF-LOG-001",
      "action": "Sample donation record added",
      "date": "2026-10-24T11:00:00+05:30",
      "actor": "Demo administrator"
    }
  ],
  "settings": {
    "profileVersion": 1,
    "name": "SEVASETU FOUNDATION",
    "tagline": "Together We Can Build a Better Society.",
    "mission": "Quality Education for All\nHealthcare & Medical Support\nWomen Empowerment\nSkill Development & Employment\nEnvironmental Protection & Tree Plantation\nAnimal Welfare\nFood & Relief Distribution\nRural & Community Development\nYouth Development\nSocial Awareness Campaigns",
    "vision": "To build an inclusive, educated, healthy, and empowered society where every individual has equal opportunities to live with dignity.",
    "email": "Sevasetufoundationindia@gmail.com",
    "phone": "+91 7895451729",
    "whatsapp": "",
    "address": "Dhanauri, District Haridwar, Uttarakhand, India",
    "website": "https://sevasetufoundationindia.org",
    "mapUrl": "",
    "youtube": "https://www.youtube.com/@sevasetufoundationindia",
    "facebook": "https://www.facebook.com/sevasetufoundation",
    "instagram": "https://www.instagram.com/sevasetufoundation26/",
    "analyticsId": "",
    "membershipFee": 1000,
    "receiptPrefix": "SSF",
    "fiscalYear": "2026–27"
  },
  "impactMilestones": [
    {
      "id": "SSF-P-001-MS1",
      "projectId": "SSF-P-001",
      "title": "Learning kits ready",
      "date": "2026-09-12",
      "status": "Completed",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-001-MS2",
      "projectId": "SSF-P-001",
      "title": "Reading sessions underway",
      "date": "2026-10-15",
      "status": "In progress",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-002-MS1",
      "projectId": "SSF-P-002",
      "title": "Health camp preparations",
      "date": "2026-10-10",
      "status": "Completed",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-002-MS2",
      "projectId": "SSF-P-002",
      "title": "Community screening camp",
      "date": "2026-11-15",
      "status": "Planned",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-003-MS1",
      "projectId": "SSF-P-003",
      "title": "Digital skills cohort begins",
      "date": "2026-09-20",
      "status": "Completed",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-003-MS2",
      "projectId": "SSF-P-003",
      "title": "Skills workshop completion",
      "date": "2026-12-10",
      "status": "Planned",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-004-MS1",
      "projectId": "SSF-P-004",
      "title": "Sapling planting drive",
      "date": "2026-10-12",
      "status": "Completed",
      "visibility": "Published"
    },
    {
      "id": "SSF-P-004-MS2",
      "projectId": "SSF-P-004",
      "title": "First survival check",
      "date": "2026-11-22",
      "status": "Planned",
      "visibility": "Published"
    }
  ],
  "impactUpdates": [
    {
      "id": "SSF-P-001-UP1",
      "projectId": "SSF-P-001",
      "title": "A new chapter for young learners",
      "body": "Sample update: volunteer-led reading sessions and learning kits support children at the community learning centre.",
      "date": "2026-10-24",
      "metric": "Learning kits distributed",
      "value": 120,
      "status": "Published",
      "approved": true,
      "photo": "",
      "photoCaption": "",
      "demo": true
    },
    {
      "id": "SSF-P-002-UP1",
      "projectId": "SSF-P-002",
      "title": "Care, closer to the community",
      "body": "Sample update: the team has prepared a community screening and awareness programme, with follow-up referrals planned.",
      "date": "2026-10-24",
      "metric": "People reached",
      "value": 240,
      "status": "Published",
      "approved": true,
      "photo": "",
      "photoCaption": "",
      "demo": true
    },
    {
      "id": "SSF-P-003-UP1",
      "projectId": "SSF-P-003",
      "title": "Building confidence through skills",
      "body": "Sample update: women are practising digital literacy and practical skills through guided community workshops.",
      "date": "2026-10-24",
      "metric": "Workshop participants",
      "value": 65,
      "status": "Published",
      "approved": true,
      "photo": "",
      "photoCaption": "",
      "demo": true
    },
    {
      "id": "SSF-P-004-UP1",
      "projectId": "SSF-P-004",
      "title": "Planting is only the beginning",
      "body": "Sample update: volunteers have planted saplings and established a watering rota. The next visit will check how they are growing.",
      "date": "2026-10-24",
      "metric": "Saplings planted",
      "value": 80,
      "status": "Published",
      "approved": true,
      "photo": "",
      "photoCaption": "",
      "demo": true
    }
  ],
  "opportunities": [
    {
      "id": "SSF-OP-001",
      "title": "Help a child discover the joy of reading",
      "projectId": "SSF-P-001",
      "location": "Community learning centre",
      "cause": "Education",
      "availability": "Weekends",
      "schedule": "Saturdays · 10:00–12:00",
      "hours": 2,
      "skills": "Teaching, Hindi, Reading",
      "capacity": 8,
      "status": "Open",
      "description": "Support small-group reading and mathematics activities. An orientation and teaching resources are provided before your first session."
    },
    {
      "id": "SSF-OP-002",
      "title": "Support a community health camp",
      "projectId": "SSF-P-002",
      "location": "Community health centre",
      "cause": "Healthcare",
      "availability": "Weekends",
      "schedule": "Sundays · 09:00–13:00",
      "hours": 4,
      "skills": "Community outreach, Registration, First aid",
      "capacity": 12,
      "status": "Open",
      "description": "Help with registration, queues and health-awareness materials. Clinical care is provided only by qualified professionals."
    },
    {
      "id": "SSF-OP-003",
      "title": "Mentor digital skills from anywhere",
      "projectId": "SSF-P-003",
      "location": "Remote",
      "cause": "Women Empowerment",
      "availability": "Flexible",
      "schedule": "One weekly session · time agreed with coordinator",
      "hours": 2,
      "skills": "Digital literacy, Mentoring, Design",
      "capacity": 6,
      "status": "Open",
      "description": "Guide learners through email, online forms and everyday digital tools. Meet your coordinator at orientation to agree your sessions."
    },
    {
      "id": "SSF-OP-004",
      "title": "Help our neighbourhood grow greener",
      "projectId": "SSF-P-004",
      "location": "Neighbourhood green space",
      "cause": "Environment",
      "availability": "Weekdays",
      "schedule": "Wednesdays · 07:00–09:00",
      "hours": 2,
      "skills": "Gardening, Photography, Logistics",
      "capacity": 10,
      "status": "Open",
      "description": "Join a local care team to water saplings, record survival and share progress from the green space."
    }
  ],
  "volunteerMatches": [],
  "partnershipEnquiries": [],
  "growthVersion": 1,
  "registrations": [],
  "attachments": [],
  "membershipPayments": []
};
