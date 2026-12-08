import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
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

class ViewErrorBoundary extends React.Component<
  { children: React.ReactNode; onReset: () => void; viewKey: string },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: { viewKey: string }) {
    if (prevProps.viewKey !== this.props.viewKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <AlertTriangle className="h-8 w-8 text-[var(--mid)]" />
          <div className="text-base font-bold">ເກີດຂໍ້ຜິດພາດໃນໜ້ານີ້</div>
          <p className="max-w-md text-xs text-[var(--muted)]">
            {this.state.error.message || "ບໍ່ສາມາດໂຫຼດໜ້ານີ້ໄດ້ຊົ່ວຄາວ"}
          </p>
          <button
            className="btn btn-primary text-xs"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ກັບຄືນໜ້າຫຼັກ
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ActiveView() {
  const { view, ready, goTo } = useApp();

  if (!ready) {
    return (
      <div className="card flex flex-col gap-3 p-6 animate-pulse">
        <div className="h-6 w-1/3 rounded bg-[var(--accent-soft)]" />
        <div className="h-3 w-full rounded bg-[var(--accent-soft)]" />
        <div className="h-24 w-full rounded bg-[var(--bg)]" />
      </div>
    );
  }

  let content: React.ReactNode;
  switch (view) {
    case "course":
      content = <CourseView />;
      break;
    case "write":
      content = <WriteView />;
      break;
    case "type":
      content = <TypeView />;
      break;
    case "num":
      content = <NumbersView />;
      break;
    case "code":
      content = <CodeView />;
      break;
    case "build":
      content = <BuildView />;
      break;
    case "speak":
      content = <SpeakView />;
      break;
    case "dict":
      content = <DictationView />;
      break;
    case "find":
      content = <FindView />;
      break;
    case "cards":
      content = <CardsView />;
      break;
    case "spell":
      content = <SpellView />;
      break;
    case "quiz":
      content = <QuizView />;
      break;
    case "review":
      content = <ReviewView />;
      break;
    case "phonic":
      content = <PhonicView />;
      break;
    case "read":
      content = <ReadView />;
      break;
    case "grammar":
      content = <GrammarView />;
      break;
    case "exam":
      content = <ExamView />;
      break;
    case "dialogue":
      content = <DialogueView />;
      break;
    case "verbs":
      content = <VerbsView />;
      break;
    case "placement":
      content = <PlacementView />;
      break;
    case "tutor":
      content = <AiTutorView />;
      break;
    case "match":
      content = <MatchGameView />;
      break;
    default:
      content = <CourseView />;
  }

  return (
    <ViewErrorBoundary viewKey={view} onReset={() => goTo("course")}>
      {content}
    </ViewErrorBoundary>
  );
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
