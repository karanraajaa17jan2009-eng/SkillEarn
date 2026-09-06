import HelperProfile from '../models/HelperProfile.js';
import User from '../models/User.js';

export async function listHelpers(req, res, next) {
  try {
    const profileQuery = {};
    if (req.query.skill) profileQuery.skills = req.query.skill;
    if (req.query.tool) profileQuery.tools = req.query.tool;
    if (req.query.level) profileQuery.level = req.query.level;
    if (req.query.minRating) profileQuery.avgRating = { $gte: Number(req.query.minRating) };
    if (req.query.active === 'true') profileQuery.currentlyActive = true;
    if (req.query.cod === 'true') profileQuery.cashOnDeliveryEnabled = true;
    if (req.query.advance === 'true') profileQuery.advancePaymentEnabled = true;
    if (req.query.aiOrHuman && req.query.skill) profileQuery[`aiOrHuman.${req.query.skill}`] = req.query.aiOrHuman;
    const profiles = await HelperProfile.find(profileQuery).populate('user', 'name email profilePhotoUrl isStudent isIdVerified').sort({ currentlyActive: -1, avgRating: -1, levelScore: -1 });
    return res.json({ success: true, helpers: profiles });
  } catch (error) {
    return next(error);
  }
}

export async function getHelperProfile(req, res, next) {
  try {
    const profile = await HelperProfile.findOne({ user: req.params.helperId }).populate('user', 'name profilePhotoUrl isStudent isIdVerified createdAt');
    if (!profile) return res.status(404).json({ success: false, message: 'Helper profile not found' });
    return res.json({ success: true, profile });
  } catch (error) {
    return next(error);
  }
}

export async function updateHelperProfile(req, res, next) {
  try {
    const profile = await HelperProfile.findOneAndUpdate({ user: req.user._id }, req.body, { new: true, runValidators: true });
    return res.json({ success: true, profile });
  } catch (error) {
    return next(error);
  }
}

export async function addPortfolioWork(req, res, next) {
  try {
    const profile = await HelperProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Helper profile not found' });
    profile.portfolioWorks.push({
      title: req.body.title,
      description: req.body.description,
      imageUrl: req.body.imageUrl,
      externalUrl: req.body.externalUrl
    });
    await profile.save();
    return res.status(201).json({ success: true, work: profile.portfolioWorks.at(-1), profile });
  } catch (error) {
    return next(error);
  }
}

export async function removePortfolioWork(req, res, next) {
  try {
    const profile = await HelperProfile.findOne({ user: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Helper profile not found' });
    const work = profile.portfolioWorks.id(req.params.workId);
    if (!work) return res.status(404).json({ success: false, message: 'Portfolio work not found' });
    work.deleteOne();
    await profile.save();
    return res.json({ success: true, profile });
  } catch (error) {
    return next(error);
  }
}
