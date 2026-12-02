import { Schema, model, models, type Document, type Model } from 'mongoose';
import { modelOn, type DbHandle } from '@/database/request-connection';

// One counter per sponsor, UTC day, placement and kind: a click on a /go link, or a sponsor popup shown.
// Upserted with $inc, so a busy day is a single document rather than one per event.
export interface ISponsorStat extends Document {
    sponsor: string;
    day: string; // 'YYYY-MM-DD', UTC
    placement: string;
    kind: 'click' | 'view';
    count: number;
}

const SponsorStatSchema = new Schema<ISponsorStat>(
    {
        sponsor: { type: String, required: true },
        day: { type: String, required: true },
        placement: { type: String, required: true },
        kind: { type: String, enum: ['click', 'view'], required: true },
        count: { type: Number, default: 0 },
    },
    { versionKey: false }
);

// The upsert key, and what the monthly report reads (sponsor first, then a day range)
SponsorStatSchema.index({ sponsor: 1, day: 1, placement: 1, kind: 1 }, { unique: true });

const compiledSponsorStat: Model<ISponsorStat> =
    (models?.SponsorStat as Model<ISponsorStat>) || model<ISponsorStat>('SponsorStat', SponsorStatSchema);

export const SponsorStat: Model<ISponsorStat> = compiledSponsorStat;

export function sponsorStatModel(db: DbHandle): Model<ISponsorStat> {
    return modelOn(db, 'SponsorStat', SponsorStatSchema, compiledSponsorStat);
}
