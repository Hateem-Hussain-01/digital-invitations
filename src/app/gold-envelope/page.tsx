import { GoldEnvelopeInvitation } from "@/components/GoldEnvelopeInvitation";
import { SAMPLE_DATA } from "@/data/invite-types";

export default function GoldEnvelopePage() {
  return (
    <GoldEnvelopeInvitation data={SAMPLE_DATA["gold-envelope"]} mode="demo" rsvpSlug="gold-envelope" />
  );
}
