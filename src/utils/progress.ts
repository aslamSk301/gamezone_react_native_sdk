import {
  GameZoneActiveOffer,
  GameZoneActiveProgress,
  GameZoneMilestone,
  GameZoneOffer,
} from '../types';

export function getEffectiveTarget(m: GameZoneMilestone): number | null {
  if (typeof m.target_value === 'number' && Number.isFinite(m.target_value)) {
    return m.target_value;
  }
  if (typeof m.target === 'number' && Number.isFinite(m.target)) {
    return m.target;
  }
  if (typeof m.target === 'string') {
    const parsed = Number.parseInt(m.target.trim(), 10);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function getMilestoneProgressFraction(m: GameZoneMilestone): number {
  if (m.is_completed) return 1;
  const t = getEffectiveTarget(m);
  const c = m.current_value;
  if (t == null || t <= 0 || c == null || c <= 0) return 0;
  return Math.max(0, Math.min(1, c / t));
}

export function getMilestoneProgressLabel(m: GameZoneMilestone): string | null {
  const c = m.current_value;
  const t = getEffectiveTarget(m);
  if (c == null || c <= 0) return null;

  if (m.type === 'complete_level') {
    return t != null ? `Level ${c} / ${t}` : `Level ${c}`;
  }
  if (m.type === 'reach_score') {
    return t != null ? `Score ${c} / ${t}` : `Score ${c}`;
  }
  if (m.type === 'play_minutes') {
    return t != null ? `${c} / ${t} min` : `${c} min`;
  }
  return t != null ? `${c} / ${t}` : `${c}`;
}

export function getActivityLabel(
  prog?: GameZoneActiveProgress | null
): string | null {
  if (!prog) return null;
  if (prog.current_level != null && prog.current_level > 0) {
    return `Level ${prog.current_level} Reached`;
  }
  if (prog.current_score != null && prog.current_score > 0) {
    return `Score ${prog.current_score}`;
  }
  if (prog.current_play_minutes != null && prog.current_play_minutes > 0) {
    return `${prog.current_play_minutes} min played`;
  }
  if (prog.status === 'installed') {
    return 'Installed';
  }
  if (prog.status === 'clicked') {
    return 'Started';
  }
  return null;
}

export function getActiveProgressFraction(prog: GameZoneActiveProgress): number {
  if (prog.total_milestones <= 0) return 0;
  return Math.max(
    0,
    Math.min(1, prog.completed_milestones / prog.total_milestones)
  );
}

export function mergeActiveProgressIntoOffers(
  offers: GameZoneOffer[],
  activeOffers: GameZoneActiveOffer[]
): GameZoneOffer[] {
  if (!activeOffers.length || !offers.length) return offers;
  const activeMap = new Map(activeOffers.map((a) => [a.id, a]));

  return offers.map((offer) => {
    const active = activeMap.get(offer.id);
    if (!active) return offer;
    return {
      ...offer,
      milestones:
        active.progress.milestones.length > 0
          ? active.progress.milestones
          : offer.milestones,
      progress: active.progress,
    };
  });
}
