export type CharacterId = 'robot' | 'woman' | 'zeus';

export interface GameState {
  currentView: 'title' | 'select' | 'novel' | 'janken' | 'transition' | 'ending';
  activeCharacterId: CharacterId | null;
  currentPhase: 1 | 2 | 3;
  affection: number; // 0 to 3
  durability: number; // 0 to 100
  history: JankenResult[];
  typingIndex: number;
}

export type JankenChoice = 'rock' | 'scissors' | 'paper';
export type JankenResult = 'win' | 'lose' | 'draw';

export interface ScenarioStep {
  text: string;
  expression: 'idle' | 'happy' | 'sad' | 'shocked';
}

export interface ScenarioBranch {
  choiceText: string;
  narrative: string;
  reaction: 'idle' | 'happy' | 'sad' | 'shocked';
  affectionDelta: number;
  durabilityDelta: number;
}

export interface PhaseData {
  introLines: ScenarioStep[];
  jankenPrompt: string; // "Father says..."
  branches: {
    win: ScenarioBranch;
    lose: ScenarioBranch;
    draw: ScenarioBranch;
  };
}

export interface CharacterData {
  id: CharacterId;
  name: string;
  title: string;
  description: string;
  initialBatteryLabel?: string;
  batteryName: string; // e.g. "バッテリー残量", "理性的余裕", "信仰心・尊厳"
  avatarStyle: string; // styling details
  phases: {
    1: PhaseData;
    2: PhaseData;
    3: PhaseData;
  };
  endings: {
    happy: {
      title: string;
      text: string;
    };
    dead: {
      title: string;
      text: string;
    };
    normal: {
      title: string;
      text: string;
    };
  };
}
