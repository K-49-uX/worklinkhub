require('dotenv').config();
const connectDB = require('./config/db');
const mongoose = require('mongoose');
const User = require('./models/User');
const Profile = require('./models/Profile');
const Plan = require('./models/Plan');
const Organization = require('./models/Organization');
const Payment = require('./models/Payment');
const Opportunity = require('./models/Opportunity');
const Follow = require('./models/Follow');
const Notification = require('./models/Notification');
const Interest = require('./models/Interest');
const Bookmark = require('./models/Bookmark');

const people = [
  ['Amina Hassan', 'Tailoring, sewing', 'Somali, English'], ['Peter Laker', 'Teaching, literacy', 'English, Kiswahili'],
  ['Mary Nakitto', 'Nursing, first aid', 'English, Kiswahili'], ['James Lokiru', 'Carpentry, repairs', 'English, Turkana'],
  ['Fatima Noor', 'Cooking, catering', 'Somali, Arabic'], ['David Okello', 'Farming, irrigation', 'English, Acholi'],
  ['Grace Achieng', 'Teaching, translation', 'English, Kiswahili, Arabic'], ['Hassan Ali', 'Mobile phone repair', 'Somali, English'],
  ['Sarah Wani', 'Childcare, community health', 'English, Arabic'], ['John Ekal', 'Welding, construction', 'English, Turkana'],
  ['Luka Makuach', 'Farming, livestock', 'English, Dinka'], ['Rebecca Nuru', 'Tailoring, business skills', 'English, Kiswahili']
];
const orgInfo = [
  ['Kakuma Skills Centre', 'Vocational training and practical skills for the community.', 'Training and livelihoods'],
  ['Health Access Network', 'Community health services and health education.', 'Community health'],
  ['Open Learning Initiative', 'Learning support and education programs for all ages.', 'Education'],
  ['Kakuma Community Cooperative', 'Local cooperative supporting livelihoods and small businesses.', 'Community livelihoods'],
  ['New Dawn Support Group', 'A community organization applying to join WorkLinkHub.', 'Community support']
];
const titles = [
  ['training', 'Basic tailoring and garment repair'], ['job', 'Community health outreach assistant'], ['volunteer', 'After-school reading circle helper'],
  ['training', 'Carpentry and furniture making course'], ['job', 'Kitchen assistant at community centre'], ['training', 'Small-scale irrigation and farming'],
  ['volunteer', 'Help with English conversation club'], ['job', 'Mobile phone repair trainee'], ['training', 'First aid for community volunteers'],
  ['job', 'School classroom assistant'], ['volunteer', 'Community garden weekend team'], ['training', 'Welding basics workshop'],
  ['job', 'Tailoring workshop assistant'], ['volunteer', 'Support a family health day'], ['training', 'Food safety and catering skills'],
  ['job', 'Cooperative produce sorting assistant'], ['volunteer', 'Help maintain the learning space'], ['training', 'Digital and phone repair basics'],
  ['job', 'Community farming project assistant'], ['volunteer', 'Kiswahili practice group helper']
];

async function seed() {
  await connectDB();
  await Promise.all([Bookmark, Interest, Notification, Follow, Opportunity, Payment, Organization, Profile, Plan, User].map(Model => Model.deleteMany({})));
  const admin = await User.create({ name: 'WorkLinkHub Admin', email: 'admin@worklinkhub.test', password: 'Admin@123', role: 'superadmin' });
  const plans = await Plan.insertMany([
    { name: 'Basic', price: 20, durationDays: 30, maxActivePosts: 5 },
    { name: 'Standard', price: 50, durationDays: 30, maxActivePosts: 15 },
    { name: 'Premium', price: 100, durationDays: 30, maxActivePosts: 50 }
  ]);
  const orgs = [];
  for (let i = 0; i < orgInfo.length; i++) {
    const [orgName, description, focus] = orgInfo[i];
    const user = await User.create({ name: orgName, email: `org${i + 1}@worklinkhub.test`, password: 'Org@1234', role: 'organization' });
    orgs.push(await Organization.create({ user: user._id, name: orgName, description: `${description} Focus: ${focus}.`, contactPhone: `+25470000000${i + 1}`, contactEmail: `contact${i + 1}@worklinkhub.test`, address: 'Kakuma, Turkana County, Kenya', status: i === 4 ? 'pending' : 'active', ...(i < 4 && { plan: plans[i % plans.length]._id, subscriptionExpiry: new Date(Date.now() + 45 * 86400000) }) }));
  }
  const residents = [];
  for (let i = 0; i < people.length; i++) {
    const [name, skillText, langText] = people[i];
    const user = await User.create({ name, email: `resident${i + 1}@worklinkhub.test`, password: 'Resident@1', role: 'resident' });
    residents.push(user);
    await Profile.create({ user: user._id, skills: skillText.split(', '), languages: langText.split(', '), bio: `I am interested in learning and contributing to my community.`, phone: `+254711000${String(i + 1).padStart(4, '0')}` });
  }
  const opportunities = [];
  for (let i = 0; i < titles.length; i++) {
    const [category, title] = titles[i];
    const org = orgs[i % 4];
    opportunities.push(await Opportunity.create({ organization: org._id, title, category, description: `Join this ${category} opportunity and build useful skills with a welcoming local team.`, requirements: ['Be ready to participate', 'Bring your interest and willingness to learn'], howToApply: `Contact ${org.contactEmail} or visit the organization office in Kakuma to apply.`, location: 'Kakuma, Turkana County', deadline: new Date(Date.now() + (14 + i) * 86400000), status: 'open' }));
  }
  const followDocs = [];
  residents.forEach((resident, i) => { const org = orgs[i % 4]; followDocs.push({ resident: resident._id, organization: org._id }); if (i % 3 === 0) followDocs.push({ resident: resident._id, organization: orgs[(i + 1) % 4]._id }); });
  await Follow.insertMany(followDocs, { ordered: false });
  await Bookmark.insertMany(residents.slice(0, 4).map((r, i) => ({ resident: r._id, opportunity: opportunities[i]._id })));
  await Interest.insertMany(residents.slice(0, 4).map((r, i) => ({ resident: r._id, opportunity: opportunities[i + 1]._id })));
  await Notification.insertMany(residents.slice(0, 5).map((r, i) => ({ resident: r._id, opportunity: opportunities[i]._id, message: `${orgs[i % 4].name} posted a new ${opportunities[i].category}: ${opportunities[i].title}`, read: i > 2 })));
  await Payment.insertMany([0, 1].map((i) => ({ organization: orgs[i]._id, plan: plans[i + 1]._id, amount: plans[i + 1].price, reference: `DEMO-PAY-${i + 1}`, status: 'pending' })));
  console.log(`Seed complete: admin ${admin.email}, ${plans.length} plans, 5 organizations, 12 residents, 20 opportunities, follows, saved items, alerts, and 2 pending payments.`);
  console.log('Demo passwords: Admin@123, Org@1234, Resident@1');
  await mongoose.disconnect();
}
seed().catch(async err => { console.error(err); await mongoose.disconnect(); process.exit(1); });
