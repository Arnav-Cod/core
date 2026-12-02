// Foundation programmes and appeals transcribed from the supplied posters.
const programmes = [
  ["education", "Education support", "Education", "School supplies, scholarships & digital learning", "Children and young people receive books, stationery and school bags. Scholarships, digital learning and career guidance help them continue their education."],
  ["healthcare", "Healthcare & medical support", "Healthcare", "Free health camps & preventive check-ups", "Free health camps and check-ups bring care closer to rural and urban communities. The programme also provides medicines and information on hygiene, nutrition and preventive care."],
  ["women", "Women’s empowerment", "Women Empowerment", "Self-help groups & financial literacy workshops", "Self-help groups, vocational training and financial literacy help women earn an income. Workshops cover entrepreneurship, leadership, legal rights and health."],
  ["skills", "Skill development & employment", "Skill Development", "Vocational & digital skills training", "Technical trades, computer skills and practical training in tailoring, beauty and hospitality prepare people for work or self-employment."],
  ["environment", "Environmental protection", "Environment", "Tree planting & water conservation", "Tree planting, water conservation, waste reduction and community education help protect local air, land and water."],
  ["cleanliness", "Cleanliness drives", "Environment", "Public-space clean-ups & plastic-free campaigns", "Residents and volunteers clean streets, parks and shared spaces. Campaigns encourage sorting waste, choosing reusable items and reducing single-use plastic."],
  ["elderly-disability", "Elderly & disability support", "Community Outreach", "Mobility aids, meals & companionship", "Older adults and people with disabilities can receive mobility aids, meals, medical assistance, help with daily activities and companionship."],
  ["animal-welfare", "Animal welfare", "Animal Welfare", "Animal rescue, vaccination & adoption support", "Volunteers support animal rescue and rehabilitation, veterinary care, vaccination, food and shelter. Adoption and anti-cruelty campaigns promote responsible care."],
  ["food-support", "Food assistance & disaster relief", "Food & Relief", "Meal distribution & emergency food packs", "Food packs and cooked meals support families, daily-wage workers, students, patients and caregivers. Emergency distributions help communities during crises and disasters."],
];

export const foundationProjects = programmes.map(([slug, name, category, activity, description]) => ({
  id: 'SSF-INIT-' + slug, name, category, activity, description,
  initiative: true, status: 'Active', image: 'assets/foundation/' + slug + '.jpg',
  lead: '', location: '', startDate: '', endDate: '', spent: 0, raised: 0
}));

export const foundationCampaigns = [
  { id: 'SSF-APPEAL-kit', name: 'Stationery for a child', type: 'Fundraising', projectId: 'SSF-INIT-education',
    description: 'A contribution of ₹550 supplies one child with a stationery kit for school.', suggestedAmount: 550, poster: 'stationery-kit' },
  { id: 'SSF-APPEAL-general', name: 'Foundation donation appeal', type: 'Fundraising', projectId: '',
    description: 'Support the foundation’s work across education, health, food assistance and community welfare.', poster: 'donation-guide' },
  { id: 'SSF-DRIVE-cleanliness', name: 'Plastic-free public spaces', type: 'Community drive', projectId: 'SSF-INIT-cleanliness',
    description: 'Join neighbourhood clean-ups and encourage the use of reusable items in streets, parks and shared spaces.', poster: 'cleanliness' },
  { id: 'SSF-DRIVE-trees', name: 'Tree plantation drive', type: 'Community drive', projectId: 'SSF-INIT-environment',
    description: 'Take part in community tree planting and local environmental awareness activities.', poster: 'environment' },
  { id: 'SSF-DRIVE-animals', name: 'Animal welfare awareness', type: 'Community drive', projectId: 'SSF-INIT-animal-welfare',
    description: 'Help raise awareness of animal welfare, adoption and responsible pet ownership.', poster: 'animal-welfare' }
].map(({poster, ...campaign}) => ({ ...campaign, image: 'assets/foundation/' + poster + '.jpg', status: 'Active' }));
