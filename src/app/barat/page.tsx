import { BaratInvitation } from "@/components/BaratInvitation";
import { SAMPLE_DATA } from "@/data/invite-types";

export default function BaratPage() {
  return (
    <BaratInvitation data={SAMPLE_DATA["barat-red"]} mode="demo" rsvpSlug="barat-red" />
  );
}
