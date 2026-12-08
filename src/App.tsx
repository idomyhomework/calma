import { useState } from "react";
import { BottomNav, type Tab } from "./components/BottomNav";
import { TodayScreen } from "./screens/TodayScreen";
import { PlaceholderScreen } from "./screens/PlaceholderScreen";

export default function App() {
  const [tab, setTab] = useState<Tab>("today");

  return (
    <>
      <main className="pb-20">
        {tab === "today" ? <TodayScreen /> : <PlaceholderScreen tab={tab} />}
      </main>
      <BottomNav current={tab} onSelect={setTab} />
    </>
  );
}
