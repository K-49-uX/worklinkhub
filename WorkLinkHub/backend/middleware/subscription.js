const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
async function checkSubscription(req, res, next) {
  try {
    const organization = await Organization.findOne({ user: req.user._id }).populate('plan');
    if (!organization || organization.status !== 'active' || !organization.plan || !organization.subscriptionExpiry || organization.subscriptionExpiry <= new Date()) {
      return res.status(403).json({ message: 'An active subscription is required to post opportunities' });
    }
    const count = await Opportunity.countDocuments({ organization: organization._id, status: 'open' });
    if (count >= organization.plan.maxActivePosts) return res.status(403).json({ message: `You have reached your limit of ${organization.plan.maxActivePosts} active posts. Close one or upgrade your plan.` });
    req.organization = organization;
    next();
  } catch (err) { next(err); }
}
module.exports = checkSubscription;
