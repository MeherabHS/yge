import { PausableMarquee } from "@/components/global/PausableMarquee";

const ticker =
  "MEET  •  CREATE  •  LEARN  •  COMPETE  •  ORGANIZE  •  ACT  •  ";

export default function EventsTicker() {
  return (
    <PausableMarquee
      text={ticker}
      repeat={3}
      label="Meet, create, learn, compete, organize and act"
      className="events-action-ticker"
      trackClassName="events-ticker-track"
    />
  );
}
