import { Redirect, Route, Router, Switch } from "wouter";
import { calma } from "./app/calma";
import { aroundNav } from "./app/viewTransition";
import { isDateKey, isMonthKey } from "./core/dates";
import { BottomNav } from "./components/BottomNav";
import { CalendarScreen } from "./screens/CalendarScreen";
import { DayScreen } from "./screens/DayScreen";
import { PlaceholderScreen } from "./screens/PlaceholderScreen";
import { BackupScreen } from "./screens/BackupScreen";
import { ThoughtCaptureButton } from "./components/ThoughtCaptureButton";

export default function App() {
  return (
    <Router aroundNav={aroundNav}>
      <main className="pb-40">
        <Switch>
          <Route path="/">
            {() => {
              const today = calma.days.today();
              return <DayScreen key={today} date={today} />;
            }}
          </Route>
          <Route path="/day/:date">
            {({ date }) =>
              isDateKey(date) ? (
                <DayScreen key={date} date={date} />
              ) : (
                <Redirect to="/" replace />
              )
            }
          </Route>
          <Route path="/calendar">
            <CalendarScreen />
          </Route>
          <Route path="/calendar/:month">
            {({ month }) =>
              isMonthKey(month) ? (
                <CalendarScreen month={month} />
              ) : (
                <Redirect to="/calendar" replace />
              )
            }
          </Route>
          <Route path="/goals">
            <PlaceholderScreen tab="goals" />
          </Route>
          <Route path="/sessions">
            <PlaceholderScreen tab="sessions" />
          </Route>
          <Route path="/backup">
            <BackupScreen />
          </Route>
          <Route>
            <Redirect to="/" replace />
          </Route>
        </Switch>
      </main>
      <BottomNav />
      <ThoughtCaptureButton />
    </Router>
  );
}
