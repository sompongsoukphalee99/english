import { AppShell } from "./components/AppShell";
import { BuildView } from "./features/build/BuildView";
import { CardsView } from "./features/cards/CardsView";
import { CodeView } from "./features/code/CodeView";
import { CourseView } from "./features/course/CourseView";
import { DialogueView } from "./features/dialogue/DialogueView";
import { DictationView } from "./features/dictation/DictationView";
import { ExamView } from "./features/exam/ExamView";
import { FindView } from "./features/find/FindView";
import { GrammarView } from "./features/grammar/GrammarView";
import { MatchGameView } from "./features/match/MatchGameView";
import { NumbersView } from "./features/numbers/NumbersView";
import { PhonicView } from "./features/phonic/PhonicView";
import { PlacementView } from "./features/placement/PlacementView";
import { QuizView } from "./features/quiz/QuizView";
import { ReadView } from "./features/read/ReadView";
import { ReviewView } from "./features/review/ReviewView";
import { SpeakView } from "./features/speak/SpeakView";
import { SpellView } from "./features/spell/SpellView";
import { AiTutorView } from "./features/tutor/AiTutorView";
import { TypeView } from "./features/type/TypeView";
import { VerbsView } from "./features/verbs/VerbsView";
import { WriteView } from "./features/write/WriteView";
import { AppProvider, useApp } from "./hooks/useAppContext";

function ActiveView() {
  const { view, ready } = useApp();

  if (!ready) {
    return (
      <div className="card flex flex-col gap-3 p-6 animate-pulse">
        <div className="h-6 w-1/3 rounded bg-[var(--accent-soft)]" />
        <div className="h-3 w-full rounded bg-[var(--accent-soft)]" />
        <div className="h-24 w-full rounded bg-[var(--bg)]" />
      </div>
    );
  }

  switch (view) {
    case "course":
      return <CourseView />;
    case "write":
      return <WriteView />;
    case "type":
      return <TypeView />;
    case "num":
      return <NumbersView />;
    case "code":
      return <CodeView />;
    case "build":
      return <BuildView />;
    case "speak":
      return <SpeakView />;
    case "dict":
      return <DictationView />;
    case "find":
      return <FindView />;
    case "cards":
      return <CardsView />;
    case "spell":
      return <SpellView />;
    case "quiz":
      return <QuizView />;
    case "review":
      return <ReviewView />;
    case "phonic":
      return <PhonicView />;
    case "read":
      return <ReadView />;
    case "grammar":
      return <GrammarView />;
    case "exam":
      return <ExamView />;
    case "dialogue":
      return <DialogueView />;
    case "verbs":
      return <VerbsView />;
    case "placement":
      return <PlacementView />;
    case "tutor":
      return <AiTutorView />;
    case "match":
      return <MatchGameView />;
    default:
      return <CourseView />;
  }
}

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
    </AppProvider>
  );
}

export default App;
