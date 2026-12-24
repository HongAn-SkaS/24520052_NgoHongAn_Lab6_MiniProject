import { model, Schema } from 'mongoose';

const petitionSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  signers: { type: [String], default: [] },
});

export const Petition = model('Petition', petitionSchema);