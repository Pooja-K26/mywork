import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

type HttpError = Error & { status: number };
type CreateActivityInput = { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
type CreateTeamInput = { name?: unknown; mascot?: unknown; members?: unknown };

function badRequest(message: string): HttpError {
  return Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string): HttpError {
  return Object.assign(new Error(message), { status: 404 });
}

function asObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw badRequest('Request body must be an object');
  return value as Record<string, unknown>;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) throw badRequest(`${field} is required`);
  return value.trim();
}

export async function listActivities() {
  return Activity.find().sort({ occurredAt: -1 }).lean();
}

export async function createActivity(input: unknown) {
  const parsed = asObject(input) as CreateActivityInput;
  const userId = requiredString(parsed.userId, 'userId');
  const teamId = requiredString(parsed.teamId, 'teamId');
  const type = requiredString(parsed.type, 'type').toLowerCase();
  const minutes = Number(parsed.minutes);

  if (!mongoose.Types.ObjectId.isValid(userId)) throw badRequest('userId must be a valid ObjectId');
  if (!mongoose.Types.ObjectId.isValid(teamId)) throw badRequest('teamId must be a valid ObjectId');
  if (!Number.isFinite(minutes) || minutes <= 0) throw badRequest('minutes must be a positive number');

  const [user, team] = await Promise.all([User.findById(userId).select('_id').lean(), Team.findById(teamId).select('_id').lean()]);
  if (!user || !team) throw badRequest('Activity must reference existing user and team');

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points: Math.round(minutes),
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const parsed = asObject(input) as CreateTeamInput;
  const name = requiredString(parsed.name, 'name');
  const mascot = requiredString(parsed.mascot, 'mascot');
  const membersRaw = parsed.members;
  const memberIds = membersRaw === undefined ? [] : membersRaw;

  if (!Array.isArray(memberIds)) throw badRequest('members must be an array');
  for (const id of memberIds) {
    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) throw badRequest('members must contain valid user ids');
  }

  const existingMembers = memberIds.length === 0 ? [] : await User.find({ _id: { $in: memberIds } }).select('_id');
  if (existingMembers.length !== memberIds.length) throw badRequest('members must reference existing users');

  const team = await Team.create({ name, mascot, members: memberIds });
  if (memberIds.length > 0) {
    await User.updateMany({ _id: { $in: memberIds } }, { $set: { team: team._id } });
  }
  return team.toObject();
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; teamName: string; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $lookup: { from: 'teams', localField: '_id', foreignField: '_id', as: 'team' } },
    { $unwind: '$team' },
    { $project: { _id: 1, totalPoints: 1, teamName: '$team.name' } },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);
  return totals.map((entry, index) => ({ teamName: entry.teamName, totalPoints: entry.totalPoints, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const email = requiredString(userEmail, 'userEmail').toLowerCase();
  const user = await User.findOne({ email }).select('_id fitnessGoal').lean();
  if (!user) throw notFound(`No user found for ${email}`);

  const recent = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).select('type').lean();
  const fallbackFocus = recent?.type === 'strength' ? 'strength' : recent?.type === 'run' || recent?.type === 'cycle' ? 'endurance' : 'mobility';
  const focus = user.fitnessGoal ?? fallbackFocus;

  let workouts = await Workout.find({ focus }).sort({ difficulty: 1, title: 1 }).lean();
  if (workouts.length === 0) workouts = await Workout.find({ focus: fallbackFocus }).sort({ difficulty: 1, title: 1 }).lean();

  return workouts.map((workout) => ({
    ...workout,
    reason: `Matched your ${focus} goal and recent ${recent?.type ?? 'activity'} activity.`,
  }));
}

export async function listProfiles() {
  return User.find().populate('team', 'name mascot').sort({ name: 1 }).lean();
}

export { User };
