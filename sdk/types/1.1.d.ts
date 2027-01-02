// What a plugin may know of Tisty, types alone. Written by scripts/plugin-kit.mjs from packages/tisty-api: do not edit.
// SPDX-License-Identifier: MIT
// An answer may bring more in a later version of the same major number, another field or another word: leave what you do not know.

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** What a proposal over a hook is compared with. */
export type AgentAgainst =
  /** The script registered here. */
  | "registered"
  /** The words approved. */
  | "approved";

/** Words that wait for the person to approve them. What they say agents.getChanges tells. */
export interface AgentAgreeing {
  /** What was approved before. */
  readonly approved: AgentApproved;
  /** Whose hand wrote them. */
  readonly hand: AgentHand;
}

/** What the person approved before. */
export type AgentApproved =
  /** Nothing of it. */
  | "never"
  /** Other words, which Tisty keeps. */
  | "kept"
  /** Something, on another computer. */
  | "elsewhere";

/** A copy Tisty kept of a file before it wrote over it. */
export interface AgentBackup {
  /** How many bytes it holds. */
  readonly bytes: number;
  /** Its number, as agents.getCopy and agents.keep take it. */
  readonly copy: number;
  /** Whether it is kept for good. */
  readonly pinned: boolean;
  /** When it was kept, or null when that is not known. */
  readonly savedAt: string | null;
}

/** What waits for a yes of the person in a document. */
export interface AgentChanges {
  /** The change an assistant proposed, or null. */
  readonly proposal: AgentWords | null;
  /** The words the person has not approved, or null. */
  readonly unagreed: AgentWords | null;
}

/**
 * An assistant that worked on a task. Two sessions of one client on one computer are told as one.
 */
export interface AgentClient {
  /** When it first wrote there. */
  readonly firstAt: string;
  /** When it last did. */
  readonly lastAt: string;
  /** Its name, or null when it said none. */
  readonly name: string | null;
  /** How many notes it left. */
  readonly notes: number;
  /** How many records it filed. */
  readonly records: number;
}

/** What a file, or a copy kept of it, says. */
export interface AgentCopy {
  /** Its text. It always comes whole. */
  readonly body: Body;
}

/**
 * How a document of Agents stands on this computer. It never says what a file outside Tisty says.
 */
export interface AgentDoc {
  /** The names of the ones it is for that are not on this computer. */
  readonly absent: readonly string[];
  /** Words that wait for the person to approve them, or null. */
  readonly agreeing: AgentAgreeing | null;
  /** The document itself. */
  readonly called: AgentNamed;
  /** Whether an assistant takes the rule only copied by hand, as Tisty writes no file for it. */
  readonly clipboard: boolean;
  /** Whether it reads as code. */
  readonly code: boolean;
  /** The ids of the assistants a rule can be copied to with agents.copyRule. */
  readonly copyTo: readonly string[];
  /**
   * Whether the person turned Agents off as a whole here, so no assistant can be turned on alone.
   */
  readonly folderOff: boolean;
  /** Whether this computer writes it. */
  readonly here: AgentHere;
  /** What it carries. */
  readonly kind: AgentKind;
  /** The name to show for it. */
  readonly label: string;
  /**
   * Whom it is for: global for all of them, shared for a skill of the folder several read, or the
   * id of an assistant.
   */
  readonly level: string;
  /** The name of whom it is for, or null when its level is global or shared. */
  readonly levelName: string | null;
  /** The names of the assistants on this computer that do not get it. */
  readonly missed: readonly string[];
  /** The name its file has. */
  readonly name: string;
  /** The properties its file opens with. */
  readonly own: AgentFront;
  /** The files it is written to. */
  readonly places: readonly AgentPlace[];
  /** What names the words it was read from. */
  readonly print: string;
  /** A change of an assistant that waits, or null. */
  readonly proposal: AgentProposal | null;
  /** The documents that would write the same file here. */
  readonly rivals: readonly AgentNamed[];
  /** The names of the ones the person has not decided on. */
  readonly unasked: readonly string[];
  /** Who wrote its side when the file changed too, or null. */
  readonly wrote: AgentWrote | null;
}

/**
 * A rule, a skill, a hook or a memory an assistant proposed, with no document until the person
 * approves it.
 */
export interface AgentDraft {
  /** When it was proposed. */
  readonly at: string;
  /** Its id. */
  readonly id: string;
  /** What it would be. */
  readonly kind: AgentKind;
  /** The name the assistant gave it. */
  readonly name: string;
  /** What it says now: agents.resolveDraft asks for it. */
  readonly print: string;
  /** Who proposed it, or null when nobody can tell. */
  readonly via: string | null;
}

/** A property a file of an assistant opens with. */
export interface AgentField {
  /** Its name. */
  readonly name: string;
  /** What it says. */
  readonly value: string;
}

/** An assistant found on this computer. */
export interface AgentFound {
  /** Its id. */
  readonly id: string;
  /** Its name. */
  readonly name: string;
  /** Whether Tisty writes its files. */
  readonly on: boolean;
}

/** The properties a file of an assistant opens with. */
export interface AgentFront {
  /** What it is for, or null. */
  readonly about: string | null;
  /** The rest. */
  readonly fields: readonly AgentField[];
  /** The lines as they are when Tisty cannot tell them apart, or null. */
  readonly raw: string | null;
}

/** Whose hand wrote something. */
export type AgentHand =
  /** It was written on this computer. */
  | "here"
  /** It was written on another one. */
  | "elsewhere"
  /** An assistant or a plugin wrote it. */
  | "agent"
  /** An earlier version of it came back. */
  | "earlier"
  /** It changed outside Tisty. */
  | "outside";

/** Whether this computer writes a document of Agents, and if not, why. */
export type AgentHere =
  /** This computer writes it. */
  | "applied"
  /** It came from another computer and waits for the person. */
  | "waiting"
  /** They approved its words, and it still waits to apply here. */
  | "approved-waiting"
  /** They chose not to apply it here. */
  | "declined"
  /** It has words they have not approved. */
  | "not-agreed"
  /** An assistant put it there, so none reads it until the person moves it. */
  | "placed-by-agent"
  /** It is a memory of another computer. */
  | "other-memory"
  /** It belongs to another computer. */
  | "other-computer"
  /** It sits in the folder of one computer, and its text names another. */
  | "apart"
  /** What wrote its file here is gone or is another document, so they have to choose. */
  | "contested"
  /** Another document writes that file here. */
  | "aside"
  /** Agents does not carry it. */
  | "away"
  /** A hook that is not registered as it reads now. */
  | "hook-waiting"
  /** It is a hook registered here. */
  | "hook-registered"
  /** It is for an assistant this Tisty does not know. */
  | "newer";

/** Which side stays. */
export type AgentKeep =
  /** The document takes what the file says. */
  | "file"
  /** The file takes what the document says. */
  | "tisty"
  /** A copy kept of the file goes back over it. */
  | "copy"
  /** The skill the assistant already had there stays, and Tisty writes none over it. */
  | "theirs";

/** What a document of Agents carries. */
export type AgentKind = "rule" | "skill" | "memory" | "hook";

/** The last session that led a task, known on this computer alone and for a week. */
export interface AgentLead {
  /** When it last wrote the state of the task. */
  readonly at: string;
  /** Whether it still counts as leading. */
  readonly leading: boolean;
  /** Whether it is still open. */
  readonly open: boolean;
}

/** The button of the plugin the person pressed. */
export type AgentLeaning =
  /** The one to approve. */
  | "approve"
  /** The one to discard. */
  | "discard";

/** A line of a file set beside its document. */
export interface AgentLine {
  /** Which side it is on. */
  readonly side: AgentSide;
  /** The line. */
  readonly text: string;
}

/** How making something of Agents ended. */
export interface AgentMade {
  /**
   * Done when the person said yes and it was made, declined when they said no, and failed when they
   * said yes and it could not be made.
   */
  readonly answer: Answer;
  /**
   * The id of the document it went into. Null when nothing was made, or when docs.read does not
   * reach it.
   */
  readonly id: string | null;
}

/** A document by its title and whose it is, so two of the same title still read apart. */
export interface AgentNamed {
  /** Whose it is. */
  readonly of: AgentOf;
  /** Its title. */
  readonly title: string;
}

/** Whose a document of Agents is. */
export type AgentOf =
  /** All the person's computers. */
  | {
      readonly kind: "everyone";
      readonly name?: never;
    }
  /** This computer. */
  | {
      readonly kind: "mine";
      readonly name?: never;
    }
  /** Another computer. */
  | {
      readonly kind: "other";
      /** Its name. */
      readonly name: string;
    };

/** A file a document is written to on this computer. */
export interface AgentPlace {
  /** The id of the assistant. */
  readonly agent: string;
  /** How many bytes it holds, or null when there is none. */
  readonly bytes: number | null;
  /** When the file last changed, or null when that is not known. */
  readonly changedAt: string | null;
  /** Whether it waits for the person to choose which document writes it. */
  readonly clash: boolean;
  /** The copies kept of it. */
  readonly copies: readonly AgentBackup[];
  /** The folder it is in, as it is shown. */
  readonly folder: string;
  /** The titles of the documents that hold it back. */
  readonly heldBy: readonly string[];
  /** Its name. */
  readonly name: string;
  /**
   * The file, from a folder with a name and with / between its parts, never its whole path: {home}/
   * for the person's own folder, {env:NAME}/ for the one that variable names, {wsl}/ for the one of
   * a Linux of WSL. When none holds it, {other}/, a mark that only tells its folder from another,
   * and its name.
   */
  readonly path: string;
  /** The names of the assistants that read it. */
  readonly readers: readonly string[];
  /** How many documents make up the file. */
  readonly shared: number;
  /** How it stands. */
  readonly state: AgentPlaceState;
  /** What the assistant had there of its own, or null. */
  readonly theirs: AgentTheirs | null;
}

/** How a file stands against the document it is written from. */
export type AgentPlaceState =
  /** The file says what its document says. */
  | {
      readonly kind: "synced";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** Its document changed, and the file has not been written since. */
  | {
      readonly kind: "pending";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The line the assistant reads the shared rules through is missing. */
  | {
      readonly kind: "unled";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /**
   * A document in this file changed or left without the approval of the person, so the file stays
   * as it was.
   */
  | {
      readonly kind: "held";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /**
   * An earlier Tisty wrote the file without noting which documents it came from, so it stays as it
   * is until the person chooses.
   */
  | {
      readonly kind: "unproven";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The file changed outside Tisty. */
  | {
      /** Whether the file is gone. */
      readonly gone: boolean;
      readonly kind: "outside";
      /** Whether its words can be taken into the document. */
      readonly mine: boolean;
      readonly why?: never;
    }
  /** The file and its document both changed. */
  | {
      readonly kind: "both";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The person turned the assistant off here. */
  | {
      readonly kind: "off";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The person has not said yes to Agents on this computer. */
  | {
      readonly kind: "no-consent";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The document says nothing yet, so there is no file. */
  | {
      readonly kind: "empty";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** It lies behind a link, and Tisty follows none. */
  | {
      readonly kind: "linked";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The document cannot be written as a file. */
  | {
      readonly kind: "broken";
      /** Why. */
      readonly why: AgentPlaceWhy;
      readonly gone?: never;
      readonly mine?: never;
    }
  /** The document opens with properties the file of this assistant cannot carry. */
  | {
      readonly kind: "fronted";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** Tisty cannot read the file. */
  | {
      readonly kind: "unreadable";
      /** Why. */
      readonly why: AgentPlaceWhy;
      readonly gone?: never;
      readonly mine?: never;
    };

/** Why a file cannot be written or read. */
export type AgentPlaceWhy =
  /** Its name or its level cannot be written as an address of the assistant. */
  | "name"
  /** The document says nothing of an assistant any more. */
  | "no-card"
  /** The block of code that holds the file is no longer whole. */
  | "broken-fence"
  /** The file is not text. */
  | "not-text"
  /** It is larger than a document may be. */
  | "too-big"
  /** It reads as if it held a password or a key. */
  | "secret"
  /** It is a link, and Tisty follows none. */
  | "linked"
  /** Tisty did not write the file, so it leaves it as it is. */
  | "foreign"
  /** Any other reason, such as one of the disk. */
  | "failed";

/** A change of an assistant that waits for the person. What it says agents.getChanges tells. */
export interface AgentProposal {
  /** On a hook, what it would change. Null on any other document. */
  readonly against: AgentAgainst | null;
  /** When it was made. */
  readonly at: string;
  /** What names its words. */
  readonly print: string;
  /** On a hook whose trigger it changes, when it ran and when it would run. Null otherwise. */
  readonly retimed: AgentRetimed | null;
  /** Whether the document changed since. */
  readonly stale: boolean;
  /** Why it can no longer be approved, or null. */
  readonly unfit: AgentUnfit | null;
  /** The assistant by its name, or a plugin by its id. Null when it said none. */
  readonly via: string | null;
}

/** What a proposal changes of when a hook runs. */
export interface AgentRetimed {
  /** The lines that say it now, as approved. */
  readonly from: string;
  /** The lines the proposal says it with. */
  readonly to: string;
}

/**
 * A document of the AGENTS folder that carries something of an agent, read from its first lines.
 */
export interface AgentRow {
  /** Whether it is for all the person's computers: outside the folder of any one of them. */
  readonly everyone: boolean;
  /** The id of the document. */
  readonly id: string;
  /** What it carries. */
  readonly kind: AgentKind;
  /** The name to show for it. */
  readonly label: string;
  /**
   * Whom it is for: global for all of them, shared for a skill of the folder several read, or the
   * id of an assistant.
   */
  readonly level: string;
  /** The name its file has. */
  readonly name: string;
  /** The skill it is a file of, or null when it is not one. */
  readonly skill: string | null;
}

/** The assistants that worked on a task. Nothing names a session. */
export interface AgentSessions {
  /** The assistants. */
  readonly items: readonly AgentClient[];
  /** The last session that led it, or null when none is known. */
  readonly lead: AgentLead | null;
  /** Where to go on when there are more, or null. */
  readonly next: string | null;
}

/** Which side a line is on. */
export type AgentSide =
  /** Both say it. */
  | "same"
  /** Only the document does. */
  | "tisty"
  /** Only the file does. */
  | "file";

/** What the assistant already had where a skill would go. */
export interface AgentTheirs {
  /** Whether the person chose to keep it. */
  readonly kept: boolean;
  /** The file or the folder, named as path in AgentPlace. */
  readonly unit: string;
}

/** Why a proposal can no longer be approved. */
export type AgentUnfit =
  /** It was made when the document was for another assistant. */
  | "retargeted"
  /** It no longer fits what the document says. */
  | "unfit";

/** What waits for a yes of the person. */
export type AgentWaits =
  /** The change an assistant proposed, as proposal of agents.getChanges tells it. */
  | "proposal"
  /**
   * The words the person has not approved, as unagreed of agents.getChanges tells them. They
   * approve them or close the window.
   */
  | "unagreed"
  /**
   * A document that sits in the folder of another computer than the one it names, when here of
   * agents.get is apart. They leave it to the folder it is in or close the window.
   */
  | "apart";

/** Whom a skill is for. */
export type AgentWhom =
  /** Every assistant. */
  | "global"
  /** Claude Code alone. */
  | "claude"
  /** The ones that read the folder skills are shared in. */
  | "shared";

/** Words that wait for the person, beside the ones they are read against. */
export interface AgentWords {
  /** On a proposal over a hook, what it is compared with. Null otherwise. */
  readonly against: AgentAgainst | null;
  /**
   * The lines of both, tisty for the ones before and file for the ones that wait. A line that holds
   * a password or a key Tisty knows comes veiled.
   */
  readonly lines: readonly AgentLine[];
  /** Whether either is longer than the lines compared. */
  readonly more: boolean;
  /** What names them. */
  readonly print: string;
  /**
   * On a hook, what its script would start doing that is worth a look. An empty list does not say
   * it is safe.
   */
  readonly signals: readonly MeterSignal[];
}

/** Who wrote the side of the document when the file changed too. */
export interface AgentWrote {
  /** When, or null when that is not known. */
  readonly at: string | null;
  /** Whose hand it was. */
  readonly hand: AgentHand;
  /** The assistant by its name, or a plugin by its id. Null when it was neither. */
  readonly via: string | null;
}

/** How bringing in what the assistants already had ended. */
export interface AgentsImported {
  /**
   * Done when something came in, however the dialog was closed, and failed when they chose
   * something and none of it came in.
   */
  readonly answer: Answer;
  /** How many documents came in. */
  readonly brought: number;
}

/** How often each hook and each skill ran in the last month. */
export interface AgentsMeters {
  /** False when the person turned the count of skills off. */
  readonly countsSkills: boolean;
  /** The hooks. */
  readonly hooks: readonly HookMeter[];
  /** The skills. */
  readonly skills: readonly SkillMeter[];
}

/** Who reads the skills that are for all. */
export interface AgentsReaders {
  /** The assistants the person decides on. */
  readonly readers: readonly SkillReader[];
  /** The skills that fall short. */
  readonly short: readonly SkillShort[];
}

/** Whether Agents is on in this computer, and which assistants it found. */
export interface AgentsState {
  /** The assistants found. */
  readonly agents: readonly AgentFound[];
  /** Whether Agents is on for the assistants as a whole. */
  readonly allOn: boolean;
  /** Whether the person said yes to Agents on this computer. */
  readonly consented: boolean;
  /**
   * Whether the person lets AI assistants in Tisty. While it is false no hook runs, even a
   * registered one.
   */
  readonly doorOpen: boolean;
  /** The id of the AGENTS folder, or null when there is none. */
  readonly folder: string | null;
  /** How many documents that folder holds. */
  readonly held: number;
  /** The id of this computer's own folder in there, or null until something of its own is made. */
  readonly home: string | null;
  /** The assistants that run hooks, found here or not. */
  readonly hookAgents: readonly HookAgent[];
  /**
   * How the skills and the hooks of Tisty itself stand on this computer, or null when there is
   * nothing to show of them.
   */
  readonly own: OwnState | null;
}

/** What could still come into the AGENTS folder. */
export interface AgentsWaiting {
  /**
   * The files of the assistants that could be brought, each named as path in AgentPlace. Null until
   * they say yes to Agents on this computer.
   */
  readonly files: readonly string[] | null;
  /**
   * How many of files are new since the person last looked, on this computer. agents.openImport
   * with again counts as looking.
   */
  readonly fresh: number;
  /** The ids of the folders of AGENTS whose memories have not been brought. */
  readonly memories: readonly string[];
}

/** An assistant that runs hooks. */
export interface HookAgent {
  /**
   * Whether it is connected to Tisty on this computer. Always false until the person says yes to
   * Agents here.
   */
  readonly connected: boolean;
  /** Its id, as agents of a hook names it. */
  readonly id: string;
  /** Its name. */
  readonly name: string;
}

/** When a hook runs. */
export type HookEvent =
  /** When a session starts. */
  | "start"
  /** When the person sends something. */
  | "prompt"
  /** Before the assistant uses a tool. */
  | "before-tool"
  /** After it did. */
  | "after-tool"
  /** When it finishes its turn. */
  | "stop";

/** How often a hook ran in the last month, and how it went. */
export interface HookMeter {
  /** How many times it stopped a call or sent a turn back. */
  readonly acted: number;
  /** How many times it was called. */
  readonly calls: number;
  /** How the calls that did not just run ended. */
  readonly counts: MeterCounts;
  /** Each day it was called. */
  readonly days: readonly MeterDay[];
  /** The id of its document. */
  readonly doc: string | null;
  /** When the first call counted was. With none, from when they count. */
  readonly firstAt: string;
  /**
   * When the last one was. With none counted, the last one before, so it may be earlier than
   * firstAt.
   */
  readonly lastAt: string;
  /** From when the person chose to count it, or null. No call before it is in any figure. */
  readonly markedAt: string | null;
  /** Its name. */
  readonly name: string;
  /** How many ran. */
  readonly ran: number;
  /**
   * How good it is, or null when it has none. It is of the version that runs now, whatever the
   * period.
   */
  readonly score: MeterScore | null;
  /** Its calls in each WSL distribution. Empty without platform.wsl. */
  readonly seats: readonly MeterPart[];
  /** How long the slow ones take, or null with none timed. */
  readonly slowMs: number | null;
  /** What part of its time limit the slow ones take, or null when that is not known. */
  readonly slowShare: number | null;
  /** Its slowest calls. */
  readonly slowest: readonly MeterSlow[];
  /** How many of them have a time. */
  readonly timed: number;
  /** How many seconds it may take, or null when that is not known. */
  readonly timeoutSeconds: number | null;
  /** Its calls around each tool. */
  readonly tools: readonly MeterTool[];
  /** The tools left out, or null. */
  readonly toolsRest: MeterRest | null;
  /** How long all of them took together. */
  readonly totalMs: number;
  /** How long half of them take at most, or null with none timed. */
  readonly typicalMs: number | null;
  /** How many went through unchecked. */
  readonly unchecked: number;
  /** What names the version the last call ran under, or null. */
  readonly version: string | null;
  /** Its calls under each version. Empty with one, or with none known. */
  readonly versions: readonly MeterPart[];
  /** What is amiss, or null. */
  readonly warning: MeterWarning | null;
}

/** Which tools a hook runs around. Other than any, only with the two moments around a tool. */
export type HookTools =
  /** Every tool, or a moment that is around none. */
  | "any"
  /** The ones that run commands. */
  | "shell"
  /** The ones that write files. */
  | "write"
  /** The ones of an MCP server. */
  | "mcp";

/** One page of a list that can be read to its end. */
export interface ListOfAgentDraft {
  /** What this page holds. */
  readonly items: readonly AgentDraft[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfAgentRow {
  /** What this page holds. */
  readonly items: readonly AgentRow[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfSkillFolder {
  /** What this page holds. */
  readonly items: readonly SkillFolder[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** What the person could do about it. */
export type MeterAdvice =
  /** See to an assistant that does not run it as it is registered. */
  | "verify"
  /** Have it run around fewer tools: to names which. */
  | "narrow"
  /** Make the script faster. */
  | "faster"
  /** Give it more seconds, or make the script faster. */
  | "deadline"
  /** Have it say why when it stops something. */
  | "reason"
  /** Take the hook out, if it guards nothing they need: it never did anything. */
  | "leave";

/** What keeps a grade down. */
export type MeterCap =
  /** It holds a password or a key Tisty knows. */
  | "secret"
  /** It runs what it downloads. */
  | "fetched"
  /** Its weakest part. */
  | "weakest";

/** How many calls of a hook ended in each way other than running. */
export interface MeterCounts {
  /** Found the script changed since it was registered. */
  readonly changed: number;
  /** Were stopped by the assistant. */
  readonly cutByAgent: number;
  /** Could not read the distribution. */
  readonly distroUnread: number;
  /** Failed. */
  readonly failed: number;
  /** Found nothing that runs its kind of script. */
  readonly noInterpreter: number;
  /** Came from an assistant without the yes of the person. */
  readonly notAllowed: number;
  /** Did not start. */
  readonly notStarted: number;
  /** Went through unchecked and published something. */
  readonly published: number;
  /** Took too long. */
  readonly timedOut: number;
  /** Came with assistants off. */
  readonly turnedOff: number;
  /** Found the hook unregistered. */
  readonly unregistered: number;
}

/** The calls of a hook in one day. */
export interface MeterDay {
  /** How many times it stopped a call or sent a turn back. */
  readonly acted: number;
  /** How many. */
  readonly calls: number;
  /** The day, as 2026-12-21. */
  readonly day: string;
  /** How many went through unchecked. */
  readonly unchecked: number;
}

/** The grade of one version of a hook. */
export interface MeterGraded {
  /** From 1 to 5, or null when it cannot be told. */
  readonly grade: number | null;
  /** What names the version. */
  readonly version: string;
}

/** How much it matters. */
export type MeterLevel = "critical" | "high" | "medium";

/** How a call of a hook ended. */
export type MeterOutcome =
  /** It ran to its end. */
  | "ran"
  /** It ended with an error. */
  | "failed"
  /** It passed its time, and Tisty ended it. */
  | "timed-out"
  /** The assistant stopped it. */
  | "cut-by-agent"
  /** Its script changed since it was registered. */
  | "changed"
  /** It is no longer registered. */
  | "unregistered"
  /** It came from an assistant without the yes of the person. */
  | "not-allowed"
  /** Nothing there runs its kind of script. */
  | "no-interpreter"
  /** It could not be started. */
  | "not-started"
  /** Tisty could not read the distribution. */
  | "distro-unread"
  /** The person had assistants off. */
  | "turned-off";

/** The calls of a hook in one distribution or under one version. */
export interface MeterPart {
  /** How many times it was called. */
  readonly calls: number;
  /** Its name, or null when that is not known. */
  readonly name: string | null;
  /** How long the slow ones take, or null with none timed. */
  readonly slowMs: number | null;
  /** What part of its time limit the slow ones take, or null when that is not known. */
  readonly slowShare: number | null;
  /** How many of them have a time. */
  readonly timed: number;
  /** How many seconds it may take, or null when that is not known. */
  readonly timeoutSeconds: number | null;
  /** How long half of them take at most, or null with none timed. */
  readonly typicalMs: number | null;
  /** How many went through unchecked. */
  readonly unchecked: number;
}

/** What a part of the grade looks at. */
export type MeterPartKind =
  /** Whether it runs to its end. */
  | "reliable"
  /** Whether it does something. */
  | "effect"
  /** Whether it is quick. */
  | "fast"
  /** Whether it runs only where it is needed. */
  | "fits";

/** Which calls of a hook count. */
export type MeterPeriod =
  /** The ones since it was last registered with a change, in the last month. */
  | "change"
  /** The ones of the last 7 days. */
  | "week"
  /** The ones of the last 30 days. */
  | "month";

/** The calls around the tools left out of the list. */
export interface MeterRest {
  /** How many calls. */
  readonly calls: number;
  /** How many tools. */
  readonly tools: number;
  /** How long all of them took together. */
  readonly totalMs: number;
}

/** How good a hook is. */
export interface MeterScore {
  /** The grade of the version before, or null. */
  readonly before: number | null;
  /** What keeps the grade down, or null. */
  readonly cap: MeterCap | null;
  /** From 1 to 5, or null while it waits. */
  readonly grade: number | null;
  /** The parts of the grade. */
  readonly parts: readonly MeterScorePart[];
  /** What its script does that is worth a look, or null when nobody looked. */
  readonly signals: readonly MeterSignal[] | null;
  /** When the calls it looks at start, or null when it looks at all. */
  readonly sinceAt: string | null;
  /** Each version, the latest called first. Empty with fewer than two. */
  readonly versions: readonly MeterGraded[];
  /** What it still lacks, or null when it has a grade. */
  readonly wait: MeterWait | null;
}

/** A part of the grade of a hook. */
export interface MeterScorePart {
  /** What the person could do, or null. */
  readonly advice: MeterAdvice | null;
  /** From 1 to 5, or null when it cannot be told. */
  readonly grade: number | null;
  /** What it looks at. */
  readonly kind: MeterPartKind;
  /** Why. */
  readonly why: MeterWhy;
  /** How many calls it is about. It comes only when the reason counts them. */
  readonly count?: number;
  /** The tool or the assistant it is about. It comes only when there is one. */
  readonly name?: string;
  /** Out of how many. It comes only with count. */
  readonly of?: number;
  /** What part of the time limit it takes. It comes only when the reason is about that. */
  readonly share?: number;
  /** The tools it could be narrowed to. It comes only with that advice. */
  readonly to?: string;
}

/** Something a script does that is worth a look. */
export interface MeterSignal {
  /** What it does. */
  readonly kind: MeterSignalKind;
  /** How much it matters. */
  readonly level: MeterLevel;
}

/** What a script does that is worth a look. */
export type MeterSignalKind =
  /** It holds a password or a key Tisty knows. */
  | "secret"
  /** It runs what it downloads. */
  | "fetched"
  /** It reaches the network. */
  | "network"
  /** It reads credentials. */
  | "credentials"
  /** Somebody else wrote it. */
  | "third-party";

/** One of the slowest calls of a hook. */
export interface MeterSlow {
  /** Whether it stopped the call or sent the turn back. */
  readonly acted: boolean;
  /** When it was. */
  readonly at: string;
  /** How long it took. */
  readonly tookMs: number;
  /** The tool it ran around, or null. */
  readonly tool: string | null;
}

/** The calls of a hook around one tool. */
export interface MeterTool {
  /** How many times it stopped a call or sent a turn back. */
  readonly acted: number;
  /** How many times it was called. */
  readonly calls: number;
  /** Its name, or null when that is not known. */
  readonly name: string | null;
  /** How many ran. */
  readonly ran: number;
  /** How long the slow ones take, or null with none timed. */
  readonly slowMs: number | null;
  /** What part of its time limit the slow ones take, or null when that is not known. */
  readonly slowShare: number | null;
  /** How many of them have a time. */
  readonly timed: number;
  /** How many seconds it may take, or null when that is not known. */
  readonly timeoutSeconds: number | null;
  /** How long all of them took together. */
  readonly totalMs: number;
  /** How long half of them take at most, or null with none timed. */
  readonly typicalMs: number | null;
  /** How many went through unchecked. */
  readonly unchecked: number;
}

/** What a hook still lacks before it has a grade. */
export interface MeterWait {
  /** The calls it has. */
  readonly calls: number;
  /** The hours it has been in use. */
  readonly hours: number;
  /** The calls it takes. */
  readonly ofCalls: number;
  /** The hours it takes. */
  readonly ofHours: number;
}

/** What is amiss with a hook. */
export interface MeterWarning {
  /** When the last of them was, or null. */
  readonly lastAt: string | null;
  /** How most of those ended, or null. */
  readonly most: MeterOutcome | null;
  /** Whether it is slow. */
  readonly slow: boolean;
  /** How many calls went through unchecked. */
  readonly unchecked: number;
}

/** Why a part of the grade is what it is. */
export type MeterWhy =
  /** Nothing is wrong: every call was checked, or it runs as it declares. */
  | "all"
  /** Some calls went through unchecked. count and of say how many. */
  | "some"
  /** Some unchecked calls published to a remote. count says how many. */
  | "published"
  /**
   * It stopped calls or sent turns back. count says how many, name on what tool when all were on
   * one, and share what part of its calls are on tools where it never acted.
   */
  | "on"
  /** It acted, but part of its calls are on tools where it never did. share says what part. */
  | "spread"
  /** It ran and never changed anything. count says how many times. */
  | "never"
  /** It has not stopped anything yet, and it is too soon to tell. */
  | "early"
  /** At that moment Tisty sees that it runs, and not what it does. */
  | "unseen"
  /** It is about its times, which the meter tells. */
  | "said"
  /** There are too few calls to tell. */
  | "few"
  /** It declares any tool and has only acted on one kind. name says which. */
  | "narrow"
  /** An assistant on its list never called it. name says which. */
  | "silent"
  /** An assistant calls it without the person's yes. name says which. */
  | "unasked"
  /** It ended with 2 where that changes nothing. count says how many times. */
  | "deaf"
  /** It stopped calls and gave no reason. count says how many. */
  | "mute"
  /** It seems to answer with what it prints, which Tisty does not read. */
  | "speaks"
  /** It looks for files next to it, and Tisty runs a copy kept in another folder. */
  | "beside";

/** How the skills and the hooks of Tisty itself stand. */
export type OwnState =
  /** Some of them are on. */
  | "on"
  /** Some assistant waits for the person in Settings. */
  | "asks"
  /** None of them is on. */
  | "off";

/** What to do with the skills that fall short. */
export type ShortAnswer =
  /** Gives them to every assistant. */
  | "give"
  /** Leaves them as they are, on this computer. */
  | "leave";

/** What happens to a folder of a skill. */
export type SkillChange =
  /** It gets a new copy. */
  | "add"
  /** The copy there stays. */
  | "keep"
  /** It is no longer written, and its files stay. */
  | "leave";

/** A folder a skill is written to. */
export interface SkillFolder {
  /** What happens to it. */
  readonly change: SkillChange;
  /** The folder, named as path in AgentPlace. */
  readonly folder: string;
  /** The names of the assistants that read it. */
  readonly readers: readonly string[];
}

/** How often a skill was used in the last month. */
export interface SkillMeter {
  /** About how many tokens it takes in every session. */
  readonly alwaysTokens: number;
  /** How many the assistant chose it. */
  readonly byAgent: number;
  /** How many the person asked for it. */
  readonly byPerson: number;
  /** When the last use was, or null. */
  readonly lastAt: string | null;
  /** Its name. */
  readonly name: string;
  /** About how many more when it is used. */
  readonly onUseTokens: number;
  /** The ids of the assistants whose use Tisty cannot see. */
  readonly unseenIn: readonly string[];
  /** On how many days. */
  readonly usedDays: number;
  /** How many times. */
  readonly uses: number;
}

/**
 * An assistant with a folder of skills of its own, which takes the skills of all only if the person
 * says so.
 */
export interface SkillReader {
  /** The skills it has there by the name of one of Tisty's, which Tisty does not write over. */
  readonly clashes: readonly string[];
  /** Its folder of skills, named as path in AgentPlace. */
  readonly folder: string;
  /** Its id. */
  readonly id: string;
  /** Its name. */
  readonly name: string;
  /** What the person said. */
  readonly said: SkillReaderSaid;
}

/** What the person said about an assistant reading the skills of all. */
export type SkillReaderSaid =
  /** Nobody asked them yet. */
  | "unasked"
  /** It reads them. */
  | "yes"
  /** They left it for later. */
  | "not-now";

/** A skill for every assistant that only some of those found here read. */
export interface SkillShort {
  /** The id of its document. */
  readonly id: string;
  /** Whether the person chose on this computer to leave it as it is, with agents.resolveShort. */
  readonly left: boolean;
  /** Its name. */
  readonly name: string;
  /** The names of the ones that read it. */
  readonly readers: readonly string[];
}

/** What fits of a list that is not read to its end. */
export interface SomeOfAgentLine {
  /** What fits. */
  readonly items: readonly AgentLine[];
  /** Whether there was more than fits; never how much. */
  readonly more: boolean;
}

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

export interface ActivityGetArgs {
  /**
   * What to tell the activity of, fifty at most: documents, tasks and scripts of the plugin's own.
   * As many things as asked for times as many days cannot be over 1550, which is fifty for the
   * thirty days it goes back by itself and today.
   */
  readonly of: readonly Thing[];
  /**
   * From when to count its runs, its score, its parts, its notes and its versions, instead of from
   * when the person set the count back: a day, all of it, or a day and a time, in the person's own
   * time. The days told are still those of from and to. One before what may be known counts as what
   * may be known, and one still to come counts as now. Left out, what the person set.
   */
  readonly countFrom?: string;
  /**
   * From when, in the person's own time: a day, all of it, or a day and a time. Left out, thirty
   * days back.
   */
  readonly from?: string;
  /**
   * Until when: a day, all of it, or a day and a time, and what came at that very time is left out.
   * Left out, now.
   */
  readonly to?: string;
}

export type AgentsAddLeadArgs = Record<string, never>;

export type AgentsCheckArgs = Record<string, never>;

export interface AgentsCopyRuleArgs {
  /** The id of the shared rule, as agents.list gives it. */
  readonly id: string;
  /** The id of the assistant, one of those copyTo tells in agents.get. */
  readonly to: string;
}

export interface AgentsCreateHookArgs {
  /** Whether it is made anew or brought. */
  readonly kind: HookSource;
  /** The ids of the assistants it is for. */
  readonly agents?: readonly string[];
  /** When it runs. */
  readonly event?: HookEvent;
  /** Whether it is for all the person's computers. */
  readonly everyone?: boolean;
  /**
   * What names the one to bring, as agents.listHooks gives it. Only with found, and then it is
   * needed.
   */
  readonly key?: string;
  /** Its name, as a file. Only with new, which needs it and every other but key. */
  readonly name?: string;
  /** How many seconds it may take. */
  readonly timeoutSeconds?: number;
  /** Which tools it runs around. */
  readonly tools?: HookTools;
}

export interface AgentsCreateRuleArgs {
  /** The id of an assistant, or global for all of them. */
  readonly to: string;
}

export interface AgentsCreateSkillArgs {
  /** What it does, on one line. */
  readonly about: string;
  /** Its name: lowercase letters, digits and dashes. */
  readonly name: string;
  /** Whom it is for. */
  readonly to: AgentWhom;
  /** Whether it is for all the person's computers. Left out, it is. */
  readonly everyone?: boolean;
}

export interface AgentsGetArgs {
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
}

export interface AgentsGetChangesArgs {
  /** The id of the document, as agents.list gives it. */
  readonly id: string;
}

export interface AgentsGetCopyArgs {
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
  /** The file, as path in AgentPlace names it. */
  readonly path: string;
  /** The number of a copy kept of it, as agents.get tells it. Left out, the file as it is now. */
  readonly copy?: number;
}

export interface AgentsGetDiffArgs {
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
  /** The file, as path in AgentPlace names it. */
  readonly path: string;
}

export interface AgentsGetHookArgs {
  /** The id of its document. */
  readonly id: string;
  /**
   * The id of the WSL distribution to do it in, as platform.listWsl gives it. It takes
   * platform.wsl. Left out, this computer.
   */
  readonly distro?: string;
}

export interface AgentsGetMetersArgs {
  /**
   * Which calls of each hook count. Left out, the ones of the last 30 days. The skills are always
   * of those 30.
   */
  readonly period?: MeterPeriod;
}

export type AgentsGetReadersArgs = Record<string, never>;

export type AgentsGetWaitingArgs = Record<string, never>;

export interface AgentsKeepArgs {
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
  /** Which side stays. */
  readonly keep: AgentKeep;
  /** The file, as path in AgentPlace names it. */
  readonly path: string;
  /**
   * The number of the copy, as agents.get tells it. Only to put one back, and then it is needed.
   */
  readonly copy?: number;
}

export interface AgentsListArgs {
  /** The ids of the documents to tell. Left out, all of them. */
  readonly only?: readonly string[];
}

export type AgentsListDraftsArgs = Record<string, never>;

export interface AgentsListHooksArgs {
  /** Which hooks to list. */
  readonly kind: HookKind;
}

export interface AgentsListSessionsArgs {
  /** The id of the task. */
  readonly task: string;
}

export interface AgentsMoveSkillArgs {
  /** The id of one document of the skill. One skill for each call. */
  readonly id: string;
  /** Whom it is for from now on. */
  readonly to: AgentWhom;
}

export interface AgentsOpenImportArgs {
  /**
   * Whether Tisty looks at the files of the assistants again first, and only what is new comes
   * marked. Left out, nothing comes marked.
   */
  readonly again?: boolean;
}

export interface AgentsPlanSkillArgs {
  /** The name of the skill. */
  readonly name: string;
  /** Whom it would be for. */
  readonly to: AgentWhom;
  /** Whom it is for now. Left out, it is a new one. */
  readonly from?: AgentWhom;
}

export interface AgentsResolveChangeArgs {
  /** The id of the document, as agents.list gives it. */
  readonly id: string;
  /** What the person is asked about. */
  readonly kind: AgentWaits;
  /**
   * What names the words: print of what agents.getChanges gave, or print of agents.get for apart.
   */
  readonly print: string;
  /** The button the person pressed, which stands out in the window of Tisty. It answers nothing. */
  readonly leaning?: AgentLeaning;
}

export interface AgentsResolveDraftArgs {
  /** The id of the draft, as agents.listDrafts gives it. */
  readonly id: string;
  /** The print agents.listDrafts gave with it. */
  readonly print: string;
  /** The button the person pressed, which stands out in the window of Tisty. It answers nothing. */
  readonly leaning?: AgentLeaning;
}

export interface AgentsResolveShortArgs {
  /** What to do with them. */
  readonly answer: ShortAnswer;
  /** The ids of the skills, as agents.getReaders gives them in short, each once. */
  readonly ids: readonly string[];
}

export interface AgentsRunHookArgs {
  /** The id of its document. */
  readonly id: string;
  /**
   * The id of the WSL distribution to do it in, as platform.listWsl gives it. It takes
   * platform.wsl. Left out, this computer.
   */
  readonly distro?: string;
}

export type AgentsRunSyncArgs = Record<string, never>;

export interface AgentsSetHeaderArgs {
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
  /** What names its words, as print of agents.get. */
  readonly print: string;
  /** What a skill is for. It is written on one line. */
  readonly about?: string;
  /** The ids of the assistants a hook is for. */
  readonly agents?: readonly string[];
  /** When a hook runs. */
  readonly event?: HookEvent;
  /** The name of a skill: lowercase letters, digits and dashes. */
  readonly name?: string;
  /** How many seconds a hook may take. */
  readonly timeoutSeconds?: number;
  /** Which tools a hook runs around. Only any when it runs around none. */
  readonly tools?: HookTools;
}

export interface AgentsSetHereArgs {
  /** Whether it applies on this computer. */
  readonly here: boolean;
  /** The id of the document, as agents.list or agents.listHooks gives it. */
  readonly id: string;
}

export interface AgentsSetHookArgs {
  /** The id of its document. */
  readonly id: string;
  /** Whether it is registered. */
  readonly on: boolean;
  /**
   * The id of the WSL distribution to do it in, as platform.listWsl gives it. It takes
   * platform.wsl. Left out, this computer.
   */
  readonly distro?: string;
}

export interface AgentsSetHookEntryArgs {
  /** The id of the assistant, as agents.getHook tells it. */
  readonly agent: string;
  /** What to do with the entry. */
  readonly do: HookEntryDo;
  /** The id of the document of the hook. */
  readonly id: string;
  /** The file, as agents.getHook tells it. */
  readonly path: string;
}

export interface AgentsSetMeterMarkArgs {
  /** The id of its document, as doc in HookMeter tells it. */
  readonly id: string;
  /** With true it counts from now on, and with false all its calls again. */
  readonly on: boolean;
}

export interface AgentsSetSyncArgs {
  /** Whether it syncs. With false it is paused. */
  readonly on: boolean;
  /** The id of an assistant, as agents.check gives it. Left out, the whole folder. */
  readonly agent?: string;
}

export interface CaptureKeepArgs {
  /** The id of the mode, as captures names it in the manifest. */
  readonly capture: string;
  /** What the person wrote. */
  readonly text: string;
}

export type ClockListArgs = Record<string, never>;

export interface ClockRangArgs {
  /** Which one, as clock.set named it. */
  readonly alarm: string;
  /** When it was for, in the person's own time. */
  readonly at: string;
  /**
   * Whether it comes over a minute after its time: Tisty was closed, or the computer slept. However
   * many passed, it comes once.
   */
  readonly late: boolean;
}

export interface ClockSetArgs {
  /**
   * What the plugin calls it, as the person reads it in Settings. Asked for again, it takes the
   * place of the one before.
   */
  readonly alarm: string;
  /** When to wake, or null to stop. */
  readonly when: ClockWhen | null;
}

export interface DeviceFindProgramsArgs {
  /** The bare names of the programs, each among those its permission names in the manifest. */
  readonly names: readonly string[];
}

export interface DeviceRecordArgs {
  /** What to record. */
  readonly kind: Recorded;
  /** The most seconds of sound. Left out, until the person stops it, up to an hour. */
  readonly seconds?: number;
}

export interface DocsAddEntryArgs {
  /** What the entry says. */
  readonly text: string;
  /**
   * The entry of that document it goes right before, by the id that lasts, or null for the end.
   * Left out, the end.
   */
  readonly before?: string | null;
  /** The id of the document that takes it, as docs.list gives it, in place of kind. */
  readonly doc?: string;
  /**
   * What goes over it in that document: the heading of a section, which always has one, or the
   * title of a note. A note with none says when it was added, as those Tisty adds.
   */
  readonly heading?: string;
  /**
   * The colour of the note. Left out, one Tisty picks when the note says when it was added, and
   * none otherwise.
   */
  readonly hue?: NoteHue;
  /** The type that takes the entry. Left out, doc says where it goes. */
  readonly kind?: string;
  /**
   * In a type written by days, whether it is a short note stuck beside the day and not words of the
   * day.
   */
  readonly note?: boolean;
  /**
   * How to name the document of a type written by entries, if there is none yet. Such a type always
   * asks for it.
   */
  readonly title?: string;
}

export interface DocsAppendArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** What to add at its end, in Markdown. */
  readonly text: string;
}

export interface DocsCreateArgs {
  /** What the document says, in Markdown. Its first heading is its title. */
  readonly text: string;
  /** The id of the folder it goes in. Left out, it is loose. */
  readonly folder?: string;
  /**
   * For a document for assistants, whether to go on where a file it would reach already says
   * something else. That file is left as it is and waits for the person. Left out, the call answers
   * unfit.
   */
  readonly leaveTaken?: boolean;
  /**
   * Whether only to tell if these words may be made a document and where they would go, with
   * nothing made and nobody asked. It never tells of a file or a document already there, so the
   * call itself may still answer unfit.
   */
  readonly try?: boolean;
}

export interface DocsCreateFolderArgs {
  /** What it is called. */
  readonly name: string;
  /** The id of the folder it goes in. Left out, it is in none. */
  readonly folder?: string;
  /** One of the hues Tisty has for a folder. */
  readonly hue?: string;
  /** One of the icons Tisty draws for a folder. */
  readonly icon?: string;
}

export interface DocsDeleteEntryArgs {
  /** The entry or the piece, as docs.listEntries names it. */
  readonly entry: string;
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /**
   * The print of the entry, or that of the document, as docs.listEntries or the last write gave it:
   * the entry goes only while it still names what it says.
   */
  readonly print: string;
  /**
   * Whether the heading and the notes of a whole entry stay, and only its words go. Left out, they
   * go too. A piece takes none.
   */
  readonly keepNotes?: boolean;
}

export interface DocsDrawArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** What next said, with the same entries, for what did not fit. */
  readonly after?: string;
  /** Which entries or pieces, as docs.listEntries names them, or nothing for every entry. */
  readonly entries?: readonly string[];
  /**
   * The print docs.listEntries gave: the entries are drawn only while it still names what the
   * document says. Left out, as they are now.
   */
  readonly print?: string;
}

export interface DocsGetArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** What next said, to go on from where the last answer was cut. */
  readonly after?: string;
}

export interface DocsListArgs {
  /** What next said, for the page that follows. */
  readonly after?: string;
  /** Only those that meet it. Left out, all of them. */
  readonly every?: Filter;
  /** Whether each comes with what its headers say. Left out, without it. */
  readonly fields?: boolean;
  /** The id of a folder, for the documents in it and in those below it. */
  readonly folder?: string;
}

export interface DocsListBlocksArgs {
  /** One of the plugin's own languages. Left out, all those its manifest declares. */
  readonly language?: string;
}

export interface DocsListEntriesArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** What next said, for the entries that follow. */
  readonly after?: string;
}

export type DocsListFoldersArgs = Record<string, never>;

export interface DocsMoveArgs {
  /** The ids of the documents, as docs.list gives them. */
  readonly ids: readonly string[];
  /** Whether to put them away in the archive, or take them out of it. Left out, neither. */
  readonly archived?: boolean;
  /**
   * The id of the document they go right before, in the order the person sees. Left out, they keep
   * their order.
   */
  readonly before?: string;
  /** The id of the folder they go in, or null for none. Left out, they stay where they are. */
  readonly folder?: string | null;
}

export interface DocsMoveEntryArgs {
  /** The id of the document the entry is on, as docs.list gives it. */
  readonly doc: string;
  /**
   * The print docs.get or the last write gave, or that of the entry when entry names it: the entry
   * goes only while it still names what it says.
   */
  readonly print: string;
  /**
   * With no kind, the entry it goes right before, by the id that lasts, or null for the end: of the
   * document, or of its entry for a note among the words of one. Left out, the end.
   */
  readonly before?: string | null;
  /**
   * The entry or the note, by the id that lasts docs.listEntries gives, in place of heading and
   * text.
   */
  readonly entry?: string;
  /** The heading of the entry, as the document writes it. Left out, entry names it. */
  readonly heading?: string;
  /** What it becomes. Left out, it stays in its document and changes its place there. */
  readonly kind?: EntryGoes;
  /**
   * What the entry says, to tell which one when several have that heading. Not needed when it is
   * the only one.
   */
  readonly text?: string;
  /**
   * The id of the document it goes to, which kind doc always asks for, or of the list a task goes
   * in. For the diary, the day it goes to, as 2026-12-21, or nothing for today.
   */
  readonly to?: string;
}

export interface DocsOpenLinkArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** The number docs.draw gave the link, valid while print is. */
  readonly link: number;
  /**
   * The print docs.draw or docs.get gave: the link opens only while it still names what the
   * document says.
   */
  readonly print: string;
}

export interface DocsRemoveEntriesArgs {
  /** What goes. All of them go, or none. */
  readonly entries: readonly EntryRead[];
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
}

export interface DocsSearchArgs {
  /**
   * The words to find, every one of them, with a "quoted phrase" whole. Blank, it finds nothing,
   * except in titles alone, where it gives those changed last.
   */
  readonly query: string;
  /** Only those that meet it. One whose header cannot be read now is left out. */
  readonly every?: Filter;
  /** Where to look. Left out, in all they say. */
  readonly in?: SoughtIn;
  /** How many to tell at most. Left out, 20. */
  readonly limit?: number;
}

export interface DocsSetFieldsArgs {
  /** The documents and what changes in each. All of them change, or none. */
  readonly items: readonly FieldsOf[];
  /**
   * For a document for assistants, whether to go on where a file it would reach already says
   * something else. That file is left as it is and waits for the person. Left out, the call answers
   * unfit. A try does not tell.
   */
  readonly leaveTaken?: boolean;
  /** Whether only to tell if it can be done, with nothing written. */
  readonly try?: boolean;
}

export interface DocsUnflagArgs {
  /** The id of the document, as docs.list gives it. */
  readonly doc: string;
  /** The heading of the idea, as ideasFlagged gives it. */
  readonly heading: string;
  /** What the idea says, as ideasFlagged gives it. */
  readonly text: string;
}

export interface DocsUpdateArgs {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /**
   * The print docs.get or the last write gave: the text goes in only while it still names what the
   * document says.
   */
  readonly print: string;
  /** What the whole document is to say, in Markdown. */
  readonly text: string;
}

export interface DocsUpdateEntryArgs {
  /** The entry or the piece, as docs.listEntries names it. */
  readonly entry: string;
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /**
   * The print of the entry, or that of the document, as docs.listEntries or the last write gave it:
   * the entry changes only while it still names what it says.
   */
  readonly print: string;
  /** The colour of a note, or null for none. Left out, it stays. */
  readonly hue?: NoteHue | null;
  /** Null takes off the mark an assistant left on a note. Left out, it stays. */
  readonly mark?: null;
  /**
   * What it is to say, in Markdown, without its heading. Of a note, without its first line, and
   * only a note may be left empty. Left out, its words stay.
   */
  readonly text?: string;
}

export interface DraftsDropArgs {
  /** Which one, as drafts.hold named it. */
  readonly draft: string;
}

export interface DraftsGetArgs {
  /**
   * The document, for all that is held of it, of what is in it and of what is to go in it, or one
   * entry, for that one alone. Left out, all the plugin holds.
   */
  readonly of?: Thing;
}

export interface DraftsHoldArgs {
  /** What is written so far, whole. */
  readonly text: string;
  /** Where it goes once it is saved. */
  readonly to: DraftFor;
  /** One already held, by its name, to go on with it. Left out, it is a new one. */
  readonly draft?: string;
  /**
   * The print of the last text this page took: of what was there when the person began to write, or
   * of a draft it goes on with. Of an entry, its own or the one of its document. Typing does not
   * change it. Of what is not there yet, none.
   */
  readonly print?: string;
  /**
   * What was there when the person began to write, whole, instead of its print, for who kept the
   * words and not the print.
   */
  readonly was?: string;
  /**
   * What Tisty does with it once this page closes. Left out, save. With several pages, the most
   * careful of what they said.
   */
  readonly whenClosed?: WhenClosed;
  /**
   * True when half of these words and half of others would mean nothing, as in a drawing or a table
   * of data: Tisty never puts them together with what somebody else wrote. They are saved while
   * their place says what it did, and wait once it does not. Once a page says so, it holds for that
   * draft. A block is always so.
   */
  readonly whole?: boolean;
}

export interface DraftsSaveArgs {
  /** Which one, as drafts.hold named it. */
  readonly draft: string;
}

export interface EventsChangedArgs {
  /**
   * What changed, of what the plugin may read. With kind tasks they are tasks, and with kind docs,
   * documents, for a plugin made for 1.1; with any other kind it comes empty, and a later version
   * may name there what changed of that kind.
   */
  readonly items: readonly TaskChange[];
  /** What kind of thing changed. */
  readonly kind: EventKind;
  /** Whether more changed than is named: read again what you show. */
  readonly more: boolean;
}

export interface FilesAddArgs {
  /** What it is called, with its ending, which for a file of a place is the one it has there. */
  readonly name: string;
  /** What it holds, in base64. Left out, from says it. */
  readonly bytes?: string;
  /**
   * What it holds: loose words, or a file of a place the plugin may read. Left out, bytes says it.
   */
  readonly from?: Thing;
}

export interface FilesForgetAsideArgs {
  /** What files.setAside or files.listAside gave. */
  readonly aside: string;
}

export interface FilesListArgs {
  /**
   * Where to look: a place or a folder in it, a document, a task, or a folder of Tisty for the
   * files of its documents. A single file gives its own card.
   */
  readonly of: Thing;
  /** What next said, for the page that follows. */
  readonly after?: string;
  /** Whether to look in the folders below too. Left out, it does. */
  readonly deep?: boolean;
  /** The endings to list, without the dot. Left out, any. */
  readonly endings?: readonly string[];
}

export interface FilesListAsideArgs {
  /** What next said, for the page that follows. */
  readonly after?: string;
}

export interface FilesPutBackArgs {
  /** What files.setAside or files.listAside gave. */
  readonly aside: string;
}

export interface FilesReadArgs {
  /** The form to give it in. */
  readonly form: FileForm;
  /** The file, as files.list names it. */
  readonly of: Thing;
  /** What next said, for the part that follows. */
  readonly after?: string;
}

export interface FilesSetAsideArgs {
  /** The file, in a folder the person gave for good to write in. */
  readonly of: Thing;
  /** Where the piece is looked for. */
  readonly part: AsidePart;
  /**
   * The whole piece as files.read gives it, with its passwords and keys covered. An item is told by
   * what it says, whatever its blanks.
   */
  readonly says: string;
}

/**
 * What Tisty says once to a page as it loads, by postMessage, with the only port it ever gives.
 * Every call goes through that port, as a text in JSON-RPC 2.0.
 */
export interface Hello {
  /** The version of the API Tisty serves, as major.minor. */
  readonly api: string;
  /** It is always hello. */
  readonly kind: "hello";
  /** How Tisty looks now. look.changed tells the next one. */
  readonly look: LookChangedArgs;
  /** Which page of the plugin this is. */
  readonly page: PageKind;
  /** The permissions the person gave the plugin. */
  readonly permissions: readonly string[];
  /**
   * That the view stands beside what the person has open, under a bar of Tisty's own with its title
   * and the button that closes it. Only there.
   */
  readonly beside?: true;
  /** The document a card is over. Only in a card. */
  readonly card?: CardChangedArgs;
  /** The folder the page is of, and what to open at. Only in the page of a folder. */
  readonly folder?: FolderChangedArgs;
  /**
   * The task or the document the person had open, named as links.getCard takes it. Only in a view,
   * and only when the plugin may read it. One opened beside it hears of the next one with
   * view.changed.
   */
  readonly near?: string;
  /** The document a sheet shows. Only in a sheet. */
  readonly sheet?: SheetChangedArgs;
}

export interface HistoryCompareArgs {
  /** What it is, any of the same. */
  readonly now: Thing;
  /**
   * What it was: a document, a file of a place, a version of one, something proposed or loose
   * words.
   */
  readonly was: Thing;
  /** What next said, for the part that follows. */
  readonly after?: string;
}

export interface HistoryGetArgs {
  /** The document or the file, with the version. */
  readonly of: Thing;
  /** What next said, for the part that follows. */
  readonly after?: string;
}

export interface HistoryKeepArgs {
  /**
   * The document, or the file of a place, to keep a version of, or one of its versions to give it a
   * name.
   */
  readonly of: Thing;
  /** What to call it, for the person to find it later. Only for now. */
  readonly name?: string;
  /** When. Left out, now. */
  readonly when?: KeepWhen;
}

export interface HistoryListArgs {
  /** The document, or the file of a place, to list the versions of. */
  readonly of: Thing;
  /** What next said, for the page that follows. */
  readonly after?: string;
}

export interface HistoryRestoreArgs {
  /** The document or the file, with the version to go back to. */
  readonly of: Thing;
}

export interface LinkedAskArgs {
  /** The names to ask for, each as the manifest gives it. Left out, all of them. */
  readonly patterns?: readonly string[];
}

export interface LinkedCheckArgs {
  /** The one file to look at. Left out, every file the plugin wrote. */
  readonly path?: string;
}

export interface LinkedGetArgs {
  /** The file, as linked.list names it. */
  readonly path: string;
}

export type LinkedListArgs = Record<string, never>;

export interface LinkedProposeArgs {
  /** The files, each named once. */
  readonly changes: readonly LinkedWrite[];
}

export interface LinkedResolveArgs {
  /** The files, each named once. */
  readonly changes: readonly LinkedMove[];
}

export interface LinksGetCardArgs {
  /** The id of a task or a document, as the network gives it. */
  readonly id: string;
}

export interface LinksGetFileArgs {
  /** The id of the file, as the network gives it. */
  readonly id: string;
}

export interface LinksGetNetworkArgs {
  /** Only the nodes that meet it, with the links between them. */
  readonly every?: NodeFilter;
  /** The id of the node to start beside. Left out, it is what was touched last. */
  readonly near?: string;
}

export interface LinksGetPreviewArgs {
  /** The id of the file, as the network gives it. */
  readonly id: string;
}

export interface LiveChangedArgs {
  /** What comes with it. */
  readonly kind: LiveKind;
  /**
   * What the call answers now, every page of it in one. With more, its items are only those that
   * are new or changed. Null when it is over.
   */
  readonly value: unknown;
  /** Which one, as live.watch named it. */
  readonly watch: string;
}

export interface LiveDropArgs {
  /** Which one, as live.watch named it. */
  readonly watch: string;
}

export interface LiveWatchArgs {
  /** The name of a call that reads what Tisty holds, as tasks.list. */
  readonly method: string;
  /** What to send it, as when calling it, but for after: every page of it comes at once. */
  readonly args?: Readonly<Record<string, unknown>>;
}

export interface MirrorDropArgs {
  /** The mirror, by its name. */
  readonly mirror: string;
  /**
   * One document alone, or several, fifty at most. The mirror stays. With remove, the files they
   * left behind go, all of them or none, and each document is paused on this computer in every
   * place it still goes to. Without it, each leaves the mirror on all the person's computers, with
   * its file and its document as they are, until the person lets it back in.
   */
  readonly of?: Thing | readonly Thing[];
  /**
   * One of its places alone. The mirror stays, and is paused there. Only with remove, or with of.
   */
  readonly place?: string;
  /**
   * Whether to take its files away too, which Tisty asks the person and keeps a copy of. Left out,
   * they stay as they are.
   */
  readonly remove?: boolean;
}

export interface MirrorListArgs {
  /** What next said, for the page that follows. */
  readonly after?: string;
  /** One mirror, by its name. Left out, all the plugin keeps. */
  readonly mirror?: string;
  /** One document, one key of its own data, or a folder of Tisty for all in it. Left out, all. */
  readonly of?: Thing;
}

export interface MirrorPauseArgs {
  /** True to pause, false to go on. On this computer alone. */
  readonly paused: boolean;
  /** One mirror, by its name. Left out, all the plugin keeps. */
  readonly mirror?: string;
  /** One document or one key of its own data alone. Left out, all. */
  readonly of?: Thing;
  /** One of its places alone. Left out, all. */
  readonly place?: string;
}

export interface MirrorRunArgs {
  /** One mirror, by its name. Left out, all the plugin keeps. */
  readonly mirror?: string;
  /** One document or one key of its own data alone. Left out, all. */
  readonly of?: Thing;
}

export interface MirrorSetArgs {
  /** The mirrors, in one question to the person. All of them are kept, or none. */
  readonly mirrors: readonly MirrorAsked[];
  /** Whether only to tell what would change, with nothing asked and nothing written. */
  readonly try?: boolean;
}

export interface MirrorShapeArgs {
  /** What to turn it into. */
  readonly into: ShapeInto;
  /** The name of the mirror. */
  readonly mirror: string;
  /** What it is a piece of. */
  readonly of: Thing;
  /** The piece, never cut but where the mirror said. */
  readonly text: string;
}

export interface NetworkAskSiteArgs {
  /** What the plugin wants it for, on one line. The person reads it. */
  readonly why: string;
  /** The address to propose. Left out, the person writes it. */
  readonly address?: string;
}

export interface NetworkFetchArgs {
  /**
   * An https address, on its own port and with no user in it, of a host the person approved, or any
   * address of a site they gave with network.askSite.
   */
  readonly url: string;
  /**
   * The account to send it with, as network.signIn named it. With the permission network.signIn
   * alone. Its key goes in authorization, only to the hosts of that account in the manifest, and
   * never beside a secret. Any redirect is the answer.
   */
  readonly account?: string;
  /**
   * What next said, for the part that follows, beside the same url, account and secret and nothing
   * else. Nothing is sent again: Tisty kept the answer.
   */
  readonly after?: string;
  /** What to send, up to 500 KB of text. GET and HEAD take none. */
  readonly body?: string;
  /**
   * What to send in place of body, in base64, as an image or any other file. The plugin says its
   * type in content-type.
   */
  readonly bytes?: string;
  /**
   * A file to send in place of body, as files.list names it: of a place, or kept inside Tisty. The
   * plugin needs what files.read needs for it. Its type goes in content-type, unless the plugin
   * says one.
   */
  readonly file?: Thing;
  /** The form to give the answer in, as content. Left out, it comes only as body. */
  readonly form?: AnswerForm;
  /**
   * Up to 32 headers. Cookies, the host, the origin, the user agent and how the body travels are
   * Tisty's to say, never the plugin's. Beside a secret, neither are Range and If-Range.
   */
  readonly headers?: Readonly<Record<string, string>>;
  /** What the request does. Left out, it is GET. */
  readonly method?: Verb;
  /**
   * The parts of a form to send in place of body, as a page sends one with files. Tisty says its
   * content-type.
   */
  readonly parts?: readonly SentPart[];
  /**
   * A secret of the plugin's settings to send with it. Only to the host that setting names, and a
   * redirect to another is not followed. Where the answer repeats one of 20 characters or more,
   * Tisty puts [secret] in its place.
   */
  readonly secret?: SecretSent;
  /** How long to wait for the whole answer, for a server that takes long. Left out, answerMs. */
  readonly waitSeconds?: number;
}

export interface NetworkSignInArgs {
  /** The name the service gave the author for the plugin. Never a secret. */
  readonly client: string;
  /** Which of the accounts in the manifest: its own signInAt. */
  readonly signInAt: string;
  /** What to ask the service for, in its own words. */
  readonly scopes?: readonly string[];
}

export interface NoticesShowArgs {
  /**
   * What it says, up to 120 characters and shown on one line. The heading is the plugin's name,
   * which Tisty writes.
   */
  readonly text: string;
  /** Where it takes the person when it is pressed. Left out, it brings Tisty to the front. */
  readonly open?: NoticeOpens;
}

export interface PermissionsAskArgs {
  /** The method the plugin wants to call. */
  readonly method: string;
  /**
   * For a linked method: a file as linked.list names it, or a name as it says it is barred. Left
   * out, it is enough that any approved place is within reach.
   */
  readonly path?: string;
  /**
   * Which of them, when the manifest asks for the same permission more than once, as the manifest
   * narrows it: one type alone is { "kind": "helpers/recipe" }, and one it does not narrow is {}.
   * Left out, any of them is enough.
   */
  readonly reach?: Narrowed;
}

export type PermissionsChangedArgs = Record<string, never>;

export interface PermissionsCheckArgs {
  /** The method to look at. */
  readonly method: string;
  /**
   * For a linked method: a file as linked.list names it, or a name as it says it is barred. Left
   * out, it is enough that any approved place is within reach.
   */
  readonly path?: string;
  /**
   * Which of them, when the manifest asks for the same permission more than once, as the manifest
   * narrows it: one type alone is { "kind": "helpers/recipe" }, and one it does not narrow is {}.
   * Left out, any of them is enough.
   */
  readonly reach?: Narrowed;
}

export type PingArgs = Record<string, never>;

export interface PlacesAskArgs {
  /** Whether the person picks files or a folder. */
  readonly kind: PlaceKind;
  /** What the plugin will do there, all of it. The picker says so. */
  readonly uses: readonly PlaceUse[];
  /**
   * Whether to look for what it suggests in each Linux distribution of this computer too. It needs
   * platform.wsl.
   */
  readonly distros?: boolean;
  /**
   * The endings of the files it takes, without the dot. Left out, any. For files, the picker shows
   * those first. For a folder to bring from, the person is told them and no mirror brings any other
   * from there: their last yes counts, and a folder already given for any stays so.
   */
  readonly endings?: readonly string[];
  /**
   * Whether it is for this time alone: it is forgotten when the page closes. Left out, it is for
   * good.
   */
  readonly once?: boolean;
  /** A place the plugin already has, to do more there or to say where it goes on this computer. */
  readonly place?: string;
  /**
   * Where the person may want to look. Tisty shows them all of it, those that are not there yet
   * apart, and never tells the plugin which are. Not with place.
   */
  readonly suggest?: readonly Suggest[];
}

export interface PlacesChangedArgs {
  /** Which place, as places.list names it. */
  readonly place: string;
}

export type PlacesListArgs = Record<string, never>;

export type PlatformListWslArgs = Record<string, never>;

export interface ProcessesDropArgs {
  /** The script, by its name. */
  readonly script: string;
}

export interface ProcessesKeepArgs {
  /** The scripts, in one question for all of them. All are approved, or none. */
  readonly scripts: readonly ScriptAsked[];
}

export interface ProcessesListArgs {
  /** One script, by its name. Left out, all the plugin has approved. */
  readonly script?: string;
}

export interface ProcessesRunArgs {
  /**
   * The name of the script. It ends in .ps1, .sh, .py or .js, and that says what runs it. One of
   * Python names utf-8 as its encoding, or none.
   */
  readonly name: string;
  /** The script, whole, up to 64 KB of UTF-8. The person reads all of it before they say yes. */
  readonly script: string;
  /**
   * What the script reads from its standard input, up to 1 MB of UTF-8, as long as the whole call
   * fits in one message. The person may look at it before they say yes. Left out, it reads nothing.
   */
  readonly input?: string;
  /**
   * Whether what it writes to its standard output comes back. The person is told that the plugin
   * will read it. Left out, it is not kept.
   */
  readonly output?: boolean;
  /**
   * A folder the person gave for good, as places.list names it, for the script to work in. Whatever
   * it was given for, the script may write there. One inside a Linux distribution of WSL has the
   * script run in that distribution, and needs platform.wsl. Left out, it works in an empty folder
   * of its own.
   */
  readonly place?: string;
  /** How long it may run, from 1,000 to 600,000 milliseconds. Left out, it is 60,000. */
  readonly timeoutMs?: number;
  /**
   * The variables the script finds in its environment, up to 10, each a name and its text. A name
   * is TISTY_ and then capital letters, digits and underscores, 64 characters at most, and never
   * one that Tisty's own programs read, such as TISTY_DATA. A text is one line of 1 to 500
   * characters, with no control character and no space at either end. The person reads each name
   * and text before they say yes. Left out, it gets none.
   */
  readonly vars?: Readonly<Record<string, string>>;
}

export interface ReviewsDropArgs {
  /** Which one, as reviews.propose named it, or a write of the plugin that waits. */
  readonly review: string;
}

export interface ReviewsListArgs {
  /** What next said, for the page that follows. */
  readonly after?: string;
  /** Whether each comes with what the headers of the words that wait say. Left out, without it. */
  readonly fields?: boolean;
  /** Only these. Left out, all. */
  readonly kinds?: readonly ReviewKind[];
  /** The document it is about, or a folder for all in it. Left out, all. */
  readonly of?: Thing;
}

export interface ReviewsOpenArgs {
  /** Which one, as reviews.list, mirror.list or a write names it. */
  readonly review: string;
  /**
   * The print of the words the plugin saw waiting. When others wait there by now, it is refused and
   * not opened.
   */
  readonly print?: string;
  /**
   * What to mark to begin with. Left out, nothing, and so it is where what waits gives no such
   * choice.
   */
  readonly suggest?: ReviewLeaning;
}

export interface ReviewsOutcomeArgs {
  /** Which one, as reviews.propose named it, or a write of the plugin that waits. */
  readonly review: string;
}

export interface ReviewsProposeArgs {
  /** What it is to say, whole, in Markdown. */
  readonly text: string;
  /**
   * What it is about: a document to change, or the folder for a new document. Left out, a new
   * document with no folder.
   */
  readonly of?: Thing;
  /**
   * The print of what it said when the plugin read it. To change something it is needed, and for
   * something new it is refused. Only a plugin that may read it is told when it says something else
   * by now.
   */
  readonly print?: string;
  /** Why, on one line. The person reads it. */
  readonly why?: string;
}

export type SettingsChangedArgs = Record<string, never>;

export type SettingsGetArgs = Record<string, never>;

export interface ShareCheckArgs {
  /** The share, as the plugin named it. */
  readonly share: string;
}

export interface ShareCreateArgs {
  /** The id of the document, as docs.list gives it. */
  readonly doc: string;
  /** The document as Markdown, not encrypted by Tisty. */
  readonly text: string;
  /** What the document is called. */
  readonly title: string;
  /** The share the plugin already holds of this document, which this one takes the place of. */
  readonly share?: string;
  /** How many days the person wants it to last. Left out, the plugin decides. */
  readonly ttlDays?: number;
}

export interface ShareDeleteArgs {
  /** The share, as the plugin named it. */
  readonly share: string;
}

export interface ShareRenewArgs {
  /** The share, as the plugin named it. */
  readonly share: string;
}

export interface StoreDeleteArgs {
  /** The name it was kept under. */
  readonly key: string;
  /** What it hangs from. Left out, what hangs from nothing. */
  readonly of?: Thing;
}

export interface StoreGetAllArgs {
  /** The next of the page before. Left out, from the start. */
  readonly after?: string;
  /** Only what is kept under this name, whatever it hangs from. Left out, all. */
  readonly key?: string;
}

export interface StoreGetArgs {
  /** The name it was kept under. */
  readonly key: string;
  /** What it hangs from. Left out, what hangs from nothing. */
  readonly of?: Thing;
}

export interface StoreListArgs {
  /** Only the names kept under this. Left out, those that hang from nothing. */
  readonly of?: Thing;
  /**
   * True for those that go to the person's other computers, false for those that stay on this one.
   * Left out, both.
   */
  readonly synced?: boolean;
}

export interface StoreSetArgs {
  /** A name the plugin chooses, with no control characters. It is never a path. */
  readonly key: string;
  /** Any JSON, up to 64 KB once written. */
  readonly value: unknown;
  /**
   * What it hangs from: a task, a document, an entry or a folder the plugin may read. It leaves
   * with it for good.
   */
  readonly of?: Thing;
  /**
   * Whether it goes to the person's other computers: true needs store.synced, false keeps it on
   * this one alone and takes it from the others. Left out, it stays where it was, and something new
   * stays on this computer, or goes to the others when the plugin has only store.synced.
   */
  readonly sync?: boolean;
}

export type SyncCheckArgs = Record<string, never>;

export type SyncRunArgs = Record<string, never>;

export interface TasksAddNoteArgs {
  /** The id of the task. */
  readonly task: string;
  /** What the note says. */
  readonly text: string;
}

export interface TasksCloseArgs {
  /** The id of the task, as tasks.list gives it. */
  readonly id: string;
  /** Whether to open it again instead. Left out, it is closed as done. */
  readonly reopen?: boolean;
}

export interface TasksCreateArgs {
  /** What the task says, in one line of up to 500 characters. */
  readonly title: string;
  /** The day it is for, as 2026-12-21, or 2026-12-21T09:30 with an hour in this computer's zone. */
  readonly day?: string;
  /** The day it is due by, written as day is. */
  readonly deadline?: string;
  /** The id of the list it goes in. Left out, the task goes in no list. */
  readonly list?: string;
  /** How much it asks of the person. Left out, it has none. */
  readonly priority?: Priority;
  /**
   * When it is to ring, up to 10, each with its hour, in the person's own time. It needs
   * notices.show too.
   */
  readonly reminders?: readonly string[];
  /**
   * The https:// page the task comes from, up to 2000 characters, with its host in ASCII as `new
   * URL()` writes it. A page makes one task: with one already, nothing is written and created is
   * false. Tisty takes away only what tracks, and takes GitHub's ways to write a page as one. The
   * rest is kept whole in the task, where the person reads it, so never send a page with a key in
   * it or a link that works once: one where Tisty sees a password or a key is refused.
   */
  readonly source?: string;
  /** Its first steps, in order: up to 50, each one line of up to 500 characters. */
  readonly steps?: readonly string[];
  /** Its tags, without #. */
  readonly tags?: readonly string[];
}

export interface TasksGetArgs {
  /** The id of the task. */
  readonly id: string;
}

export interface TasksListArgs {
  /** What next said, for the page that follows. */
  readonly after?: string;
  /** Only those that meet it. It may say the status in place of status, never both. */
  readonly every?: TaskFilter;
  /** With status closed, the first day they were done on, that day too. */
  readonly from?: string;
  /** The id of a list, for the tasks in it alone. */
  readonly list?: string;
  /** Which ones to list. Left out, the open ones. */
  readonly status?: TaskStatus;
  /** With status closed, the last day they were done on, that day too. */
  readonly to?: string;
}

export type TasksListListsArgs = Record<string, never>;

export interface TasksListNotesArgs {
  /** The id of the task. */
  readonly task: string;
  /** What next said, for the notes before those. */
  readonly after?: string;
}

export interface TasksListRecordsArgs {
  /** The id of the task. */
  readonly task: string;
}

export interface TasksSearchArgs {
  /**
   * The words to find, every one of them, with a "quoted phrase" whole. Blank, it finds nothing.
   */
  readonly query: string;
  /** Only those that meet it. */
  readonly every?: TaskFilter;
  /** How many to tell at most. Left out, 20. */
  readonly limit?: number;
}

export interface TasksUpdateArgs {
  /** The id of the task, as tasks.list gives it. What is left out stays as it is. */
  readonly id: string;
  /** The tags to put on it, without #. */
  readonly addTags?: readonly string[];
  /** The day it is for, or null for none. */
  readonly day?: string | null;
  /** The day it is due by, or null for none. */
  readonly deadline?: string | null;
  /** The id of the list it goes in, or null for none. */
  readonly list?: string | null;
  /** How it is put first, or null for no way. */
  readonly priority?: Priority | null;
  /**
   * When it is to ring, each with its hour, in the person's own time. These take the place of those
   * it had. A new one needs notices.show too.
   */
  readonly reminders?: readonly string[];
  /** The tags to take off it, without #. */
  readonly removeTags?: readonly string[];
  /** The steps to add, change or take out. The rest stay. */
  readonly steps?: readonly StepChange[];
  /**
   * What it is called. The reminders it has ring with this name, which needs no other permission.
   */
  readonly title?: string;
}

export interface TextsDrawArgs {
  /** The Markdown to draw, as a document of Tisty writes it. */
  readonly text: string;
}

export interface TextsOpenLinkArgs {
  /** The number texts.draw gave the link, in its data-link. */
  readonly link: number;
  /** The very text texts.draw was given. */
  readonly text: string;
}

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** Why nobody can tell whether a document meets a filter. */
export type ApartWhy =
  /** What it says cannot be read on this computer now. */
  | "unread"
  /** It says something beside does not name, or two things that cannot both be. */
  | "strange";

/** Who wrote something. Never the computer it came from. */
export type Author =
  /** The person. */
  | "person"
  /** An assistant. */
  | "agent"
  /** A plugin. */
  | "plugin";

/** One block of the plugin's own in a document it reads. */
export interface BlockFound {
  /** Whether its source was longer than fits. */
  readonly cut: boolean;
  /** The document it is in. */
  readonly doc: DocCard;
  /** The language it is written with, which may be mmd for mermaid. */
  readonly language: string;
  /** Its place among the document's blocks of that language, from 0. */
  readonly nth: number;
  /** The heading it sits under, or null when there is none but the document's own title. */
  readonly section: string | null;
  /** What the block holds. */
  readonly source: string;
}

/** Some days in a row. With neither end, any day. */
export interface DaySpan {
  /** The first one. */
  readonly from?: string;
  /** The last one, that day too. */
  readonly to?: string;
}

/** A line that says something was decided. */
export interface Decision {
  /** The line, from 1. */
  readonly line: number;
  /** Whether it is struck out. */
  readonly replaced: boolean;
  /** What it says. Past 100 characters it is cut and ends in … */
  readonly said: string;
}

/** The document another is a page of. */
export interface DocAbove {
  /** Its id. */
  readonly id: string;
  /** The language it is written in, or null when it says none. */
  readonly language: string | null;
  /** Its title, or null when it has none. */
  readonly title: string | null;
}

/** What became of a document the person may have to be shown before it is written. */
export interface DocAgreed {
  /**
   * Done once it was written, or once a try told it may be. Only a document for assistants may end
   * otherwise: waiting when it is left for the person, and declined when they said no.
   */
  readonly answer: Outcome;
  /** Always null in these two calls. */
  readonly entry: EntryNow | null;
  /** The id of the document. Empty when none was made. */
  readonly id: string;
  /** Names what it says now, to send to docs.update. Empty when nothing was written. */
  readonly print: string;
  /** The name of what waits, as reviews.list gives it, or null when nothing does. */
  readonly review: string | null;
  /**
   * With try, each file of its own the document would go to, among those in places the plugin
   * reads. Empty otherwise.
   */
  readonly things: readonly Thing[];
}

/** A document that may meet the filter, or may not. */
export interface DocApart {
  /** Its id. */
  readonly id: string;
  /** Why it is not told. */
  readonly why: ApartWhy;
}

/** A document, without its words. */
export interface DocCard {
  /** Whether it is archived, by itself or by what holds it. */
  readonly archived: boolean;
  /** When it was last written, or null when that is not known. */
  readonly changedAt: string | null;
  /** When it was made, or null when that is not known. */
  readonly createdAt: string | null;
  /** Whether an assistant left a mark on it that waits for the person. */
  readonly flagged: boolean;
  /** The id of the folder it is in, or null when it is loose. */
  readonly folder: string | null;
  /** The id of the document, the same the links and the other calls name it by. */
  readonly id: string;
  /**
   * One of doc, diary and ideas, or the plugin's own type as it declared it. Another plugin's reads
   * doc.
   */
  readonly kind: string;
  /** The language it is written in, or null when it says none. */
  readonly language: string | null;
  /** Whether it is locked, by itself or by what holds it. */
  readonly locked: boolean;
  /**
   * The id of the document it is a page of, or null: it is none's, or the plugin may not read that
   * one.
   */
  readonly pageOf: string | null;
  /** Its tags. */
  readonly tags: readonly string[];
  /** Its title, or null when it has none. */
  readonly title: string | null;
}

/** Entries of a document, drawn as Tisty draws its Markdown. */
export interface DocDrawn {
  /** What this answer holds, in the order it was asked for. */
  readonly items: readonly DrawnEntry[];
  /**
   * What to send back as after, with the same entries, for what did not fit, or null when nothing
   * is left.
   */
  readonly next: string | null;
  /** What the whole document says now, in one mark, the same docs.get gives. */
  readonly print: string;
}

/** The entries of a document, in the order it has them. */
export interface DocEntries {
  /** What this page holds. */
  readonly items: readonly DocEntry[];
  /** What to send back as after for the entries that follow, or null when these are the last. */
  readonly next: string | null;
  /**
   * What the whole document says now, in one mark, the same docs.get gives. When it changes from
   * one page to the next, the document changed: start again.
   */
  readonly print: string;
}

/**
 * One entry of a document: a day in a type written by days, a note in the sheet of ideas or in a
 * document seen as notes, and in any other what goes from a heading to the next one, whatever their
 * levels.
 */
export interface DocEntry {
  /**
   * The day it is, as 2026-12-21, in a type written by days, or null. Two entries may be the same
   * day.
   */
  readonly day: string | null;
  /**
   * What names it. For a plugin made for 1.1 it goes on naming it when it moves, when it is changed
   * and when the rest of the document changes, and never names another. For one made for 1.0, only
   * while print stays the same.
   */
  readonly entry: string;
  /**
   * Its heading, or null for what the document says before the first one. The title of the document
   * is no heading.
   */
  readonly heading: string | null;
  /**
   * How deep its heading is, from 1 to 6, or null: it has none, or it is the first line of a note.
   */
  readonly level: number | null;
  /** What it holds, in order. An entry with nothing under its heading has none. */
  readonly pieces: readonly DocPiece[];
  /**
   * Names what this entry says, heading and all, whatever the rest of the document says. Null for a
   * plugin made for 1.0.
   */
  readonly print: string | null;
}

/** A document that holds the words. */
export interface DocFound {
  /** The document it is a page of, or null: it is none's, or the plugin may not read that one. */
  readonly above: DocAbove | null;
  /** Whether it is archived, by itself or by what holds it. */
  readonly archived: boolean;
  /** When it was last written, or null when that is not known. */
  readonly changedAt: string | null;
  /** When it was made, or null when that is not known. */
  readonly createdAt: string | null;
  /** Whether an assistant left a mark on it that waits for the person. */
  readonly flagged: boolean;
  /** The id of the folder it is in, or null when it is loose. */
  readonly folder: string | null;
  /** The id of the document, the same the links and the other calls name it by. */
  readonly id: string;
  /**
   * One of doc, diary and ideas, or the plugin's own type as it declared it. Another plugin's reads
   * doc.
   */
  readonly kind: string;
  /** The language it is written in, or null when it says none. */
  readonly language: string | null;
  /**
   * A line that holds at least one of the words, or null when there is none to show, as when the
   * title holds them all.
   */
  readonly line: string | null;
  /** Whether it is locked, by itself or by what holds it. */
  readonly locked: boolean;
  /**
   * The id of the document it is a page of, or null: it is none's, or the plugin may not read that
   * one.
   */
  readonly pageOf: string | null;
  /** Its tags. */
  readonly tags: readonly string[];
  /** Its title, or null when it has none. */
  readonly title: string | null;
}

/** A document of a list, with what its headers say when they are asked for. */
export interface DocListed {
  /** The document it is a page of, or null: it is none's, or the plugin may not read that one. */
  readonly above: DocAbove | null;
  /** Whether it is archived, by itself or by what holds it. */
  readonly archived: boolean;
  /** When it was last written, or null when that is not known. */
  readonly changedAt: string | null;
  /** When it was made, or null when that is not known. */
  readonly createdAt: string | null;
  /** What docs.get gives as fields, or null when they were not asked for or cannot be read now. */
  readonly fields: FieldsRead | null;
  /** Whether an assistant left a mark on it that waits for the person. */
  readonly flagged: boolean;
  /** The id of the folder it is in, or null when it is loose. */
  readonly folder: string | null;
  /** The id of the document, the same the links and the other calls name it by. */
  readonly id: string;
  /**
   * One of doc, diary and ideas, or the plugin's own type as it declared it. Another plugin's reads
   * doc.
   */
  readonly kind: string;
  /** The language it is written in, or null when it says none. */
  readonly language: string | null;
  /** Whether it is locked, by itself or by what holds it. */
  readonly locked: boolean;
  /**
   * The id of the document it is a page of, or null: it is none's, or the plugin may not read that
   * one.
   */
  readonly pageOf: string | null;
  /**
   * Where the person left it, from 0, among all the plugin reaches: of two in one folder, or two
   * pages of one document, the lower is first in the sidebar. It tells nothing else, and changes as
   * others move, come or go.
   */
  readonly position: number;
  /** Its tags. */
  readonly tags: readonly string[];
  /** Its title, or null when it has none. */
  readonly title: string | null;
  /** What docs.get gives as wordsFields, or null. */
  readonly wordsFields: FieldsRead | null;
}

/** One piece of an entry. */
export interface DocPiece {
  /**
   * When it was written, as 2026-12-21 18:08 on the clock of whoever wrote it, in a signed piece or
   * a note that says so, or null.
   */
  readonly at: string | null;
  /**
   * What names it. For a plugin made for 1.1 it goes on naming it when it moves, when it is changed
   * and when the rest of the document changes, and never names another. For one made for 1.0, only
   * while print stays the same.
   */
  readonly entry: string;
  /** The colour a note names, or null. */
  readonly hue: NoteHue | null;
  /** What it is. */
  readonly kind: PieceKind;
  /** The mark an assistant left on a note, waiting for the person, or null. */
  readonly mark: IdeaMark | null;
  /**
   * Names what this piece says, whatever the rest of the document says. Null for a plugin made for
   * 1.0.
   */
  readonly print: string | null;
  /**
   * What it says, in Markdown. A signed piece starts with the line that signs it; a note comes
   * without the marks that make it one.
   */
  readonly text: Body;
  /**
   * What the first line of a note says when it names no date, colour or side, or null. For a plugin
   * made for 1.0 the text begins with it too.
   */
  readonly title: string | null;
  /** Who signed it, in a signed piece, or null. */
  readonly via: string | null;
}

/** A document with its words. */
export interface DocRead {
  /** Whether it is archived, by itself or by what holds it. */
  readonly archived: boolean;
  /** What the document says, in Markdown. */
  readonly body: Body;
  /** When it was last written, or null when that is not known. */
  readonly changedAt: string | null;
  /** When it was made, or null when that is not known. */
  readonly createdAt: string | null;
  /**
   * What the header of the document says, by the name of each field, as docs.setFields takes it. It
   * is empty when there is no header, and null when Tisty cannot read it.
   */
  readonly fields: FieldsRead | null;
  /** Whether an assistant left a mark on it that waits for the person. */
  readonly flagged: boolean;
  /** The id of the folder it is in, or null when it is loose. */
  readonly folder: string | null;
  /** The id of the document, the same the links and the other calls name it by. */
  readonly id: string;
  /** The ideas on it an assistant left a mark on, waiting for the person. */
  readonly ideasFlagged: readonly MarkedIdea[];
  /**
   * One of doc, diary and ideas, or the plugin's own type as it declared it. Another plugin's reads
   * doc.
   */
  readonly kind: string;
  /** The language it is written in, or null when it says none. */
  readonly language: string | null;
  /** Whether it is locked, by itself or by what holds it. */
  readonly locked: boolean;
  /** What to send as after for the words that follow, or null when there are no more. */
  readonly next: string | null;
  /**
   * The id of the document it is a page of, or null: it is none's, or the plugin may not read that
   * one.
   */
  readonly pageOf: string | null;
  /**
   * Names these exact words, for docs.update to change them only while they stand. Null when they
   * are not the whole document.
   */
  readonly print: string | null;
  /** Its tags. */
  readonly tags: readonly string[];
  /** Its title, or null when it has none. */
  readonly title: string | null;
  /**
   * What the header its words begin with says, under that of the document, or null when they begin
   * with none Tisty reads.
   */
  readonly wordsFields: FieldsRead | null;
}

/** A document that was written. */
export interface DocWritten {
  /** The entry that was written, or null when the call names none by an id that lasts. */
  readonly entry: EntryNow | null;
  /** The id of the document. */
  readonly id: string;
  /** Names what it says now, to send to docs.update. */
  readonly print: string;
}

/** One page of the documents. */
export interface DocsListed {
  /** Those of this page nobody can tell yet if every takes in. They have not left it. */
  readonly apart: readonly DocApart[];
  /** What this page holds. */
  readonly items: readonly DocListed[];
  /** What to send back as after for the page that follows, or null when this is the last. */
  readonly next: string | null;
}

/** One entry, or one piece of it, drawn. */
export interface DrawnEntry {
  /** The entry or the piece, as it was asked for. */
  readonly entry: string;
  /**
   * Each of its pieces in a section that names it in data-entry, without the heading. Still, with
   * its pictures inside: no scripts, no addresses, and a number in data-link on each link.
   */
  readonly html: string;
}

/** How the days of an open task stand today. */
export type Due =
  /** They are still to come. */
  | "ahead"
  /** It is for today. */
  | "today"
  /** Its day passed and it has no deadline. */
  | "late"
  /** Its day came and its deadline is still far. */
  | "underway"
  /** Its deadline is near. */
  | "due-soon"
  /** Its deadline passed. */
  | "overdue";

/** How it ended when the person was asked to take an entry out. */
export interface EntryDeleted {
  /** Whether the entry went. */
  readonly answer: Answer;
  /**
   * The print that names the document now, for the next call. The one asked with when nothing went.
   */
  readonly print: string;
}

/** What an entry becomes when it is moved. */
export type EntryGoes =
  /** A task. */
  | "task"
  /** A note at the end of another document. */
  | "doc"
  /** A note under today in the diary. */
  | "diary";

/** Where an entry went. */
export interface EntryMoved {
  /** The entry in its new place, or null when it went elsewhere. */
  readonly entry: EntryNow | null;
  /** The id of the task or of the document that has it now. */
  readonly id: string;
  /** What the document it was on says now, in one mark, for the next call. */
  readonly print: string;
  /**
   * Whether it was taken off where it was. When false, that document changed or was being written
   * meanwhile, and the entry is in both: do not move it again.
   */
  readonly removed: boolean;
  /**
   * The title of the task it became, once Tisty read the days and tags in its words, or null when
   * it went elsewhere.
   */
  readonly title: string | null;
}

/** An entry as it is after a write. */
export interface EntryNow {
  /** What names it, as docs.listEntries does. */
  readonly entry: string;
  /** Names what it says now. */
  readonly print: string;
}

/** One entry, as it was when the plugin read it. */
export interface EntryRead {
  /** The entry or the piece, as docs.listEntries names it. */
  readonly entry: string;
  /**
   * Its print, or that of the document, as docs.listEntries or the last write gave it: it goes only
   * while it still names what it says.
   */
  readonly print: string;
}

/** What changes in one document. */
export interface FieldsOf {
  /** The id of the document, as docs.list gives it. */
  readonly id: string;
  /** The tags to put on it, without #. */
  readonly addTags?: readonly string[];
  /** What each field is to say, by its name, or null to take it out. Those left out stay. */
  readonly fields?: Readonly<Record<string, string | number | boolean | readonly string[] | null>>;
  /** The id of the folder it goes in, or null for none. Left out, it stays where it is. */
  readonly folder?: string | null;
  /** Which header the fields are in. Left out, that of the document. */
  readonly header?: Header;
  /**
   * The print docs.get or the last write gave: it changes only while it still names what the
   * document says. Left out, whatever it says now.
   */
  readonly print?: string;
  /**
   * The tags to take off it, without #. One written in its words cannot be taken off, and naming it
   * refuses the whole call.
   */
  readonly removeTags?: readonly string[];
}

/** What Tisty knows of a file. */
export interface FileFacts {
  /** How many bytes it has. */
  readonly bytes: number;
  /** When it last changed, or null when it is not on this computer. */
  readonly changedAt: string | null;
}

/** A folder of documents. */
export interface FolderCard {
  /** The name of its colour, or null. */
  readonly color: string | null;
  /** Whose computer it is for, or null when it is not one of assistants. */
  readonly computer: FolderOf | null;
  /** The name of its icon, or null. */
  readonly icon: string | null;
  /** The id of the folder. */
  readonly id: string;
  /** Its name, as the person sees it. */
  readonly name: string;
  /** The id of the folder it is in, or null: it is in none, or in one out of reach. */
  readonly parent: string | null;
  /** Whether the person has the plugin show this very folder. What is under it goes with it. */
  readonly shown: boolean;
}

/** Whose computer what a folder of assistants holds is for. */
export type FolderOf =
  /** This one. */
  | "this"
  /** Another of the person's, which is never named. What it holds is only read here. */
  | "other"
  /** None in particular. */
  | "everyone";

/** Two nodes Tisty guesses go together, though nobody linked them. */
export interface Guess {
  /** The place of one of them in nodes. */
  readonly from: number;
  /** How sure the guess is, from 0 to 1. */
  readonly score: number;
  /** The words they share. */
  readonly shared: readonly string[];
  /** The place of the other in nodes. */
  readonly to: number;
}

/** Something Tisty guesses goes with it. */
export interface Guessed {
  /**
   * The id of the node: that of its task, its document or its file, or the name of its tag after a
   * #.
   */
  readonly id: string;
  /** What it is. */
  readonly kind: NodeKind;
  /** What made Tisty guess it. */
  readonly method: GuessedBy;
  /** How sure the guess is, from 0 to 1. */
  readonly score: number;
  /** The words they share. */
  readonly shared: readonly string[];
  /** How it stands, or null. */
  readonly state: NodeState | null;
  /** Its title, or its name for a tag or a file. */
  readonly title: string;
}

/** What made Tisty guess that two things go together. */
export type GuessedBy =
  /** Words they share. */
  | "words"
  /** Words they share, one of them misspelt. */
  | "typo"
  /** Words that mean the same. */
  | "dictionary";

/** Which header of a document. */
export type Header =
  /** The one of the document, which is made when it has none. */
  | "document"
  /**
   * The one its words begin with, under that of the document. In a document for assistants it is
   * made when they begin with none that is read, and in any other it is never made.
   */
  | "words";

/** What holds now what an idea said. */
export interface IdeaInstead {
  /** Whether the plugin cannot find it: it is there no longer, or it is out of its reach. */
  readonly gone: boolean;
  /** The heading of the idea in that document, or null for all of it. */
  readonly heading: string | null;
  /** Its id, as tasks.get or docs.get takes it. It may be gone, or out of reach. */
  readonly id: string;
  /** What it is. */
  readonly kind: InsteadKind;
  /** What it is called, or null when it has no title or gone is true. */
  readonly title: string | null;
}

/** Why an assistant left a mark, waiting for the person. */
export interface IdeaMark {
  /** When it was left. */
  readonly at: string;
  /** What holds it now, for one that is duplicate, moved or superseded, or null. */
  readonly instead: IdeaInstead | null;
  /** Why it should go, or null when the assistant did not say. */
  readonly reason: IdeaReason | null;
  /** What the assistant said. */
  readonly said: string;
  /** The name of the assistant that left it, as the person reads it, or null. */
  readonly via: string | null;
}

/** Why an idea should go. */
export type IdeaReason =
  /** It says the same as another. */
  | "duplicate"
  /** It is somewhere else now. */
  | "moved"
  /** Another took its place. */
  | "superseded"
  /** What it says is not so. */
  | "wrong"
  /** Its time has passed. */
  | "obsolete"
  /** It was only a jotting. */
  | "scratch";

/** What a mark points to. */
export type InsteadKind =
  /** A task. */
  | "task"
  /** A document. */
  | "doc";

/** How much did not fit. */
export interface LeftOut {
  /** How many links. */
  readonly edges: number;
  /** How many nodes. */
  readonly nodes: number;
}

/** A task or a document with what is beside it, naming only what the plugin reaches. */
export interface LinkCard {
  /**
   * The tisty:// link of a task, a document or a page, as Tisty copies it for the person. Null for
   * a tag or a file, and when it could not be known.
   */
  readonly address: string | null;
  /** The tasks made from it. */
  readonly born: readonly Near[];
  /** How many bytes a document has, or null. */
  readonly bytes: number | null;
  /** When a document was last written, or null. */
  readonly changedAt: string | null;
  /** What cites it. */
  readonly citedBy: readonly Near[];
  /** What it cites. */
  readonly cites: readonly Near[];
  /** When a document was made, or null. */
  readonly createdAt: string | null;
  /** The day a task is for, as 2026-12-21, or null. */
  readonly day: string | null;
  /** The day a task is due by, as 2026-12-21, or null. */
  readonly deadline: string | null;
  /** The lines of a document that say something was decided, up to 60. */
  readonly decisions: readonly Decision[];
  /** How many more of them there are. */
  readonly decisionsMore: number;
  /** The files it uses. */
  readonly files: readonly UsedFile[];
  /** What Tisty guesses goes with it. */
  readonly guessed: readonly Guessed[];
  /**
   * The id of the node: that of its task, its document or its file, or the name of its tag after a
   * #.
   */
  readonly id: string;
  /** What came from its ideas. */
  readonly ideas: readonly Near[];
  /** The sheet of ideas it came from, or null. */
  readonly ideasFrom: Near | null;
  /** What it is. */
  readonly kind: NodeKind;
  /** The language a document is written in, or null. */
  readonly language: string | null;
  /** The same document in other languages. */
  readonly languages: readonly Tongue[];
  /** How many lines a document has, or null. */
  readonly lines: number | null;
  /** The addresses a task keeps. */
  readonly links: readonly string[];
  /** What mentions it. */
  readonly mentionedBy: readonly Near[];
  /** What it mentions. */
  readonly mentions: readonly Near[];
  /** What a task was made from, or null. */
  readonly origin: Near | null;
  /** The document it is a page of, or null. */
  readonly pageOf: Near | null;
  /** Its pages. */
  readonly pages: readonly Near[];
  /** The task it is part of, or null. */
  readonly partOf: Near | null;
  /** The tasks that are part of it. */
  readonly parts: readonly Near[];
  /** The name of the folder or the list it is in, or null. */
  readonly place: string | null;
  /** How much a task asks of the person, or null. */
  readonly priority: Priority | null;
  /**
   * All that ties it to something else, each with its name and its way. What Tisty only guesses is
   * not here.
   */
  readonly relations: readonly Relation[];
  /** The headings of a document, in order. */
  readonly sections: readonly Section[];
  /** Where a task came from, or null. */
  readonly source: string | null;
  /**
   * How the days of a task stand today, or null for a document, a task with none and one that is
   * not open.
   */
  readonly standing: Due | null;
  /** How it stands. */
  readonly state: NodeState;
  /** How many steps a task has, or null when it has none. */
  readonly steps: StepsCount | null;
  /** Its tags. */
  readonly tags: readonly string[];
  /** Its title, or its name for a tag or a file. */
  readonly title: string;
  /** How many words a document has, or null. */
  readonly words: number | null;
}

/** A folder or a list some node is in. */
export interface LinkGroup {
  /** Whether it holds what assistants read of themselves. */
  readonly agents: boolean;
  /** The name of its colour, or null. */
  readonly color: string | null;
  /** The id of the folder or the list. */
  readonly id: string;
  /** Its name, as the person sees it. */
  readonly name: string;
  /**
   * Whether Tisty keeps it for something of its own, so what is in it is not the person's everyday
   * notes.
   */
  readonly reserved: boolean;
}

/** A list of tasks. */
export interface ListCard {
  /** Whether the person put it away. */
  readonly archived: boolean;
  /** Its color as Tisty names it, or null. */
  readonly color: string | null;
  /** The id of the list. */
  readonly id: string;
  /** Its name. */
  readonly name: string;
}

/** One page of a list that can be read to its end. */
export interface ListOfFolderCard {
  /** What this page holds. */
  readonly items: readonly FolderCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfListCard {
  /** What this page holds. */
  readonly items: readonly ListCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfTaskCard {
  /** What this page holds. */
  readonly items: readonly TaskCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfTaskNote {
  /** What this page holds. */
  readonly items: readonly TaskNote[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfTaskRecord {
  /** What this page holds. */
  readonly items: readonly TaskRecord[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** An idea with a mark on it. */
export interface MarkedIdea {
  /** The heading of the idea. */
  readonly heading: string;
  /** The mark on it. */
  readonly mark: IdeaMark;
  /** What the idea says. */
  readonly text: string;
}

/** Something beside a task or a document. */
export interface Near {
  /**
   * The id of the node: that of its task, its document or its file, or the name of its tag after a
   * #.
   */
  readonly id: string;
  /** What it is. */
  readonly kind: NodeKind;
  /** How it stands, or null for a tag or a file. */
  readonly state: NodeState | null;
  /** Its title, or its name for a tag or a file. */
  readonly title: string;
}

/** The links between what the plugin reaches. */
export interface Network {
  /**
   * The links, each as numbers. The first three are the places in nodes of what links and of what
   * is linked, and the kind, which is 0 for a citation, 1 for a mention, 2 for what holds what, 3
   * for a tag and 4 for a file it uses. More numbers may follow them in a later version, and a kind
   * you do not know may come: leave them.
   */
  readonly edges: readonly (readonly [number, number, number, ...number[]])[];
  /** The folders and the lists the nodes are in. */
  readonly groups: readonly LinkGroup[];
  /** What Tisty guesses goes together. */
  readonly guessed: readonly Guess[];
  /** How much did not fit, or null when all did. */
  readonly leftOut: LeftOut | null;
  /** The place in nodes of the one to start beside, or null. */
  readonly near: number | null;
  /** What is linked. */
  readonly nodes: readonly Node[];
}

/** A node of the links. */
export interface Node {
  /** The day it was last touched, as 2026-12-21, or null when that is not known. */
  readonly day: string | null;
  /** The id of the folder or the list it is in, or null. */
  readonly group: string | null;
  /**
   * The id of the node: that of its task, its document or its file, or the name of its tag after a
   * #.
   */
  readonly id: string;
  /** What it is. */
  readonly kind: NodeKind;
  /** How it stands, or null for a tag or a file. */
  readonly state: NodeState | null;
  /** Its title, or its name for a tag or a file. */
  readonly title: string;
}

/** Which nodes of the links. What it leaves out is not told, nor counted. */
export interface NodeFilter {
  /** Of the documents, only those that meet it. One whose header cannot be read now is left out. */
  readonly docs?: Filter;
  /**
   * Any of these kinds. Left out or empty, all of them. A tag or a file comes only beside a task or
   * a document that comes.
   */
  readonly kinds?: readonly NodeKind[];
  /** Of the tasks, only those that meet it. */
  readonly tasks?: TaskFilter;
}

/** What a node of the links is. */
export type NodeKind =
  /** A document. */
  | "doc"
  /** A page of a document. */
  | "page"
  /** A task. */
  | "task"
  /** A tag. */
  | "tag"
  /** A file kept in Tisty. */
  | "file";

/** How a task or a document stands. */
export type NodeState =
  /** A task still to do, or a document in use. */
  | "open"
  /** A task an assistant says is done, waiting for the person. */
  | "said-done"
  /** A task an assistant says is not to be done, waiting for the person. */
  | "said-dropped"
  /** A task that was done. */
  | "done"
  /** A task that was dropped. */
  | "dropped"
  /** A document that was archived. */
  | "archived";

/** The colour of the paper of a note. */
export type NoteHue =
  | "pink"
  | "coral"
  | "orange"
  | "yellow"
  | "lime"
  | "green"
  | "teal"
  | "cyan"
  | "blue"
  | "lavender"
  | "violet"
  | "magenta";

/** The note that was written. */
export interface NoteWritten {
  /** The id of the note. */
  readonly id: string;
}

/** Whose task it is. */
export type Owner =
  /** The person's. */
  | "person"
  /** An assistant's. */
  | "agent";

/** What a piece of an entry is. */
export type PieceKind =
  /** Words of the document. */
  | "words"
  /**
   * Words an assistant or a plugin signed, in a type written by days. They go on to the next one
   * signed, the next note or the end of the day.
   */
  | "signed"
  /** A short note. */
  | "note";

/** A small picture of a file. */
export interface Preview {
  /** The picture as a data: address, made anew and no wider than 640 pixels. */
  readonly image: string;
}

/** How much a task asks of the person. */
export type Priority =
  /** Do it first. */
  | "do"
  /** Plan when to do it. */
  | "decide"
  /** Let someone else do it. */
  | "delegate"
  /** It can wait. */
  | "minor";

/** What a record keeps. */
export type RecordKind =
  /** A pull request. With no url, a branch that has none yet. */
  | "pr"
  /** An issue. */
  | "issue"
  /** Something left to do. */
  | "pending";

/** Where a record stands. */
export type RecordStage =
  /** It is under way. */
  | "open"
  /** A check or a review failed. */
  | "failed"
  /** What failed was fixed. */
  | "fixed"
  /** It was merged. */
  | "merged"
  /** It was solved. */
  | "solved"
  /** It was given up. */
  | "discarded";

/** Something tied to a task or a document. */
export interface Relation {
  /** The id of the node at the other end. */
  readonly id: string;
  /** What it is. */
  readonly kind: NodeKind;
  /** What ties them. */
  readonly name: RelationName;
  /** How it stands, or null for a tag, a file or a translation. */
  readonly state: NodeState | null;
  /** Its title, or its name for a tag or a file. Null for a translation. */
  readonly title: string | null;
  /** Which way it goes. */
  readonly way: RelationWay;
}

/** What ties two things. */
export type RelationName =
  /** The one it leaves from is a part of the other, both tasks. */
  | "part-of"
  /** The one it leaves from is a page of the other, both documents. */
  | "page-of"
  /** The one it leaves from is a task made from the other. */
  | "made-from"
  /** The one it leaves from came out of a note of the other. */
  | "taken-from"
  /** Both are the same document, each in its language. */
  | "translation"
  /** The one it leaves from cites the other with a link. */
  | "cites"
  /** The one it leaves from says the other's name. */
  | "mentions"
  /** The one it leaves from shows or links the other, a file. */
  | "uses"
  /** The one it leaves from wears the other, a tag. */
  | "tagged";

/** Which way a relation goes. */
export type RelationWay =
  /** It leaves from what was asked for. */
  | "out"
  /** It comes to what was asked for. */
  | "in"
  /** Both ways alike. */
  | "both";

/** A heading and what is under it. */
export interface Section {
  /** Its first byte, and the one past its last. */
  readonly bytes: Span;
  /** How deep it is, from 1. */
  readonly level: number;
  /** Its first and its last line, from 1. */
  readonly lines: Span;
  /** What the heading says. */
  readonly title: string;
}

/** What fits of a list that is not read to its end. */
export interface SomeOfBlockFound {
  /** What fits. */
  readonly items: readonly BlockFound[];
  /** Whether there was more than fits; never how much. */
  readonly more: boolean;
}

/** What fits of a list that is not read to its end. */
export interface SomeOfDocFound {
  /** What fits. */
  readonly items: readonly DocFound[];
  /** Whether there was more than fits; never how much. */
  readonly more: boolean;
}

/** What fits of a list that is not read to its end. */
export interface SomeOfTaskFound {
  /** What fits. */
  readonly items: readonly TaskFound[];
  /** Whether there was more than fits; never how much. */
  readonly more: boolean;
}

/** Where words are looked for. */
export type SoughtIn =
  /** In their titles and in what they say. */
  | "all"
  /**
   * In their titles and in that of the document each is a page of. It opens no document, so it may
   * be asked at every key. Blank, it gives those changed last.
   */
  | "titles";

/** From one place to another. */
export interface Span {
  /** Where it begins. */
  readonly from: number;
  /** Where it ends. */
  readonly to: number;
}

/** A step of a task. */
export interface StepCard {
  /** Whether it is ticked. */
  readonly done: boolean;
  /** The id of the step. */
  readonly id: string;
  /** What the step says. */
  readonly text: string;
}

/** One step to add, change or take out. */
export interface StepChange {
  /** Whether it is ticked. */
  readonly done?: boolean;
  /** The id of the step, as tasks.get gives it. Left out, it is a new one, and text is needed. */
  readonly id?: string;
  /** Whether to take it out. */
  readonly remove?: boolean;
  /** What it is to say. */
  readonly text?: string;
}

/** How many steps a task has. */
export interface StepsCount {
  /** How many are done. */
  readonly done: number;
  /** How many an assistant says are done, waiting for the person. */
  readonly saidDone: number;
  /** How many there are. */
  readonly total: number;
}

/** A task, without what it holds. */
export interface TaskCard {
  /** Whether it is done. */
  readonly closed: boolean;
  /** When it was done, or null while it is open. */
  readonly closedAt: string | null;
  /**
   * The day it counts for once done, as from and to of tasks.list read it, or null while it is
   * open. It is the day it was done on, or the one it was for when the person marked a past turn of
   * a task that repeats.
   */
  readonly closedOn: string | null;
  /** The day it is for, or null. With an hour, it is in this computer's zone. */
  readonly day: string | null;
  /** The day it is due by, or null, written as day is. */
  readonly deadline: string | null;
  /** The id of the task. */
  readonly id: string;
  /** The id of its list, or null when it is in none. */
  readonly list: string | null;
  /** Whose task it is. */
  readonly owner: Owner;
  /**
   * The id of the task it is a part of, or null. Null too when the plugin does not reach that one.
   */
  readonly partOf: string | null;
  /** Its priority, or null when the person gave it none. */
  readonly priority: Priority | null;
  /** Its tags, without their #. */
  readonly tags: readonly string[];
  /** What the task says. */
  readonly title: string;
}

/** Which tasks: those that meet all of what it says. An empty list asks for nothing. */
export interface TaskFilter {
  /** The day it is for. One with no day is left out. */
  readonly day?: DaySpan;
  /** The day it is due by. One with no deadline is left out. */
  readonly deadline?: DaySpan;
  /** The ids of some lists, for the tasks in any of them. */
  readonly lists?: readonly string[];
  /** Whose it is. */
  readonly owner?: Owner;
  /** The id of a task, for its parts. */
  readonly partOf?: string;
  /** Any of these priorities. */
  readonly priorities?: readonly Priority[];
  /** Whether they are still to do or done. */
  readonly status?: TaskStatus;
  /** The tags it wears, all of them, without #. */
  readonly tags?: readonly string[];
}

/** A task that holds the words. */
export interface TaskFound {
  /** Whether it is done. */
  readonly closed: boolean;
  /** When it was done, or null while it is open. */
  readonly closedAt: string | null;
  /**
   * The day it counts for once done, as from and to of tasks.list read it, or null while it is
   * open. It is the day it was done on, or the one it was for when the person marked a past turn of
   * a task that repeats.
   */
  readonly closedOn: string | null;
  /** The day it is for, or null. With an hour, it is in this computer's zone. */
  readonly day: string | null;
  /** The day it is due by, or null, written as day is. */
  readonly deadline: string | null;
  /** The id of the task. */
  readonly id: string;
  /**
   * A line that holds at least one of the words, or null when there is none to show, as when the
   * title holds them all.
   */
  readonly line: string | null;
  /** The id of its list, or null when it is in none. */
  readonly list: string | null;
  /** Whose task it is. */
  readonly owner: Owner;
  /**
   * The id of the task it is a part of, or null. Null too when the plugin does not reach that one.
   */
  readonly partOf: string | null;
  /** Its priority, or null when the person gave it none. */
  readonly priority: Priority | null;
  /** Its tags, without their #. */
  readonly tags: readonly string[];
  /** What the task says. */
  readonly title: string;
}

/** A note in a task's journal. */
export interface TaskNote {
  /** When it was written. */
  readonly at: string;
  /** What the note says. A secret Tisty knows by its shape comes cut out. */
  readonly body: Body;
  /** Who wrote it. */
  readonly by: Author;
  /** The id of the note. */
  readonly id: string;
  /** The id of the note that took its place, or null. */
  readonly replacedBy: string | null;
  /** The id of the step it is about, or null when it is about the whole task. */
  readonly step: string | null;
  /**
   * The assistant's name or the plugin's id, or null when it is not known or the person wrote it.
   */
  readonly via: string | null;
}

/** A task with what it holds. */
export interface TaskRead {
  /** Whether it is done. */
  readonly closed: boolean;
  /** When it was done, or null while it is open. */
  readonly closedAt: string | null;
  /**
   * The day it counts for once done, as from and to of tasks.list read it, or null while it is
   * open. It is the day it was done on, or the one it was for when the person marked a past turn of
   * a task that repeats.
   */
  readonly closedOn: string | null;
  /** The day it is for, or null. With an hour, it is in this computer's zone. */
  readonly day: string | null;
  /** The day it is due by, or null, written as day is. */
  readonly deadline: string | null;
  /** What was written to describe it, or null. */
  readonly description: string | null;
  /** The id of the task. */
  readonly id: string;
  /** The id of its list, or null when it is in none. */
  readonly list: string | null;
  /** Whose task it is. */
  readonly owner: Owner;
  /**
   * What its page says, or null when it has none. Null too when docs.read does not reach it, which
   * a plugin kept to one folder never does.
   */
  readonly page: Body | null;
  /**
   * The id of the task it is a part of, or null. Null too when the plugin does not reach that one.
   */
  readonly partOf: string | null;
  /** Its priority, or null when the person gave it none. */
  readonly priority: Priority | null;
  /**
   * What helps to understand it: pages, tickets, commits, and the tasks and documents the plugin
   * reads. A session of an assistant, a folder or a file of a computer and an address with a key in
   * it are never told.
   */
  readonly references: readonly TaskReference[];
  /** When it is to ring, soonest first, each written as day is. */
  readonly reminders: readonly string[];
  /** Its steps, in order. */
  readonly steps: readonly StepCard[];
  /** Its tags, without their #. */
  readonly tags: readonly string[];
  /** What the task says. */
  readonly title: string;
}

/** A pull request, an issue or something pending, filed on a task. */
export interface TaskRecord {
  /** When it was written. */
  readonly at: string;
  /** Its branch, or null. */
  readonly branch: string | null;
  /** Who wrote it. */
  readonly by: Author;
  /** Its last commit, or null. */
  readonly commit: string | null;
  /** The id of the record. */
  readonly id: string;
  /** What it is. */
  readonly kind: RecordKind;
  /** Its repository, or null. */
  readonly repo: string | null;
  /** Where it stands. */
  readonly stage: RecordStage;
  /** The id of the step it is about, or null when it is about the whole task. */
  readonly step: string | null;
  /** Its title. */
  readonly title: string;
  /** What it is, in a word: pr, issue or pending today, and others later. */
  readonly type: string;
  /** Its address, or null. */
  readonly url: string | null;
  /**
   * The assistant's name or the plugin's id, or null when it is not known or the person wrote it.
   */
  readonly via: string | null;
  /** Why it stands where it does, or null. */
  readonly why: string | null;
}

/** Something that helps to understand a task or one of its steps. */
export interface TaskReference {
  /** Its id. */
  readonly id: string;
  /**
   * What it points at, such as pr, issue, ticket, commit, branch, page, web, doc or task. A later
   * version may name others.
   */
  readonly kind: string;
  /** The repository of a commit or a branch, or null. */
  readonly repo: string | null;
  /** The id of the step it is about, or null when it is about the whole task. */
  readonly step: string | null;
  /**
   * Its address, the id of a document or a task, the hash of a commit or the name of a branch, or
   * null.
   */
  readonly target: string | null;
  /** Its title, or null. */
  readonly title: string | null;
}

/** Which tasks to list. */
export type TaskStatus =
  /** Those still to do. */
  | "open"
  /** Those done. One that was dropped is never told. */
  | "closed";

/** The task that was written, or the one its source already had. */
export interface TaskWritten {
  /** Whether it was written now. Always true without source. */
  readonly created: boolean;
  /**
   * The id of the task, or null when there is one already that the plugin does not reach, or that
   * the person let go.
   */
  readonly id: string | null;
}

/** The same document in another language. */
export interface Tongue {
  /** The id of that document. */
  readonly doc: string;
  /** The language. */
  readonly language: string;
}

/** A file it uses. */
export interface UsedFile {
  /** The id of the file. */
  readonly id: string;
  /** The words that show it, or null. */
  readonly shows: string | null;
}

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

export interface RefusalData {
  readonly absent: AbsentData | SaidData;
  readonly "agents-off": SaidData;
  readonly barred: (LacksData & SaidData) | SaidData;
  readonly behind: SaidData;
  readonly busy: LaterData | SaidData;
  readonly changed: (ChangedData & SaidData) | SaidData;
  readonly declined: SaidData;
  readonly denied: LacksData & SaidData;
  readonly failed: SaidData;
  readonly full: FullData | SaidData;
  readonly invalid: (InvalidData & SaidData) | SaidData;
  readonly locked: SaidData;
  readonly malformed: SaidData;
  readonly missing: SaidData;
  readonly "not-running": SaidData;
  readonly off: SaidData;
  readonly stopped: SaidData;
  readonly timeout: SaidData;
  readonly "too-big": SaidData;
  readonly unapproved: SaidData;
  readonly unfit: (CauseData & SaidData) | UnfitData;
  readonly unknown: SaidData;
  readonly unreadable: SaidData;
}

export interface TistyMethods {
  /**
   * Asks the person to put back the line Gemini reads the shared rules through. It writes too the
   * files that waited for that line. Tisty shows the person every document and file that would
   * change, and only their yes does it, for what was shown alone. Once for a click or a key in the
   * view that asks, within a second, or while one of its commands runs; a yes makes room for one
   * more. Permission `agents.write` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.addLead": { args: AgentsAddLeadArgs; value: Answered };
  /**
   * Tells whether Agents is on in this computer, and which assistants it found. It looks inside no
   * folder of an assistant before the person says yes to Agents here. Permission `agents.read`
   * (medium) and `docs.read` (minimal). Since 1.0.
   */
  "agents.check": { args: AgentsCheckArgs; value: AgentsState };
  /**
   * Asks the person to add the words of a shared rule at the end of an assistant's own rule. Tisty
   * shows the person every document and file that would change, and only their yes does it, for
   * what was shown alone. Once for a click or a key in the view that asks, within a second, or
   * while one of its commands runs; a yes makes room for one more. Permission `agents.write`
   * (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.copyRule": { args: AgentsCopyRuleArgs; value: AgentMade };
  /**
   * Asks the person to make a hook, or to bring one found in a file of an assistant. A new one
   * starts with a script that lets every call through, and neither runs until it is registered. A
   * new one says its name, event, tools, timeoutSeconds, agents and everyone, and one to bring says
   * its key. With any of them missing, it answers invalid. Once for a click or a key in the view
   * that asks, within a second, or while one of its commands runs; a yes makes room for one more.
   * Permission `agents.hooks` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.createHook": { args: AgentsCreateHookArgs; value: AgentMade };
  /**
   * Asks the person to make an empty rule. Tisty shows the person every document and file that
   * would change, and only their yes does it, for what was shown alone. Once for a click or a key
   * in the view that asks, within a second, or while one of its commands runs; a yes makes room for
   * one more. Permission `agents.write` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.createRule": { args: AgentsCreateRuleArgs; value: AgentMade };
  /**
   * Asks the person to make a skill. It says its name, what it does and whom it is for. With any of
   * them missing, it answers invalid. Tisty shows the person every document and file that would
   * change, and only their yes does it, for what was shown alone. Once for a click or a key in the
   * view that asks, within a second, or while one of its commands runs; a yes makes room for one
   * more. Permission `agents.write` (critical) and `docs.read` (minimal). Since 1.0.
   * @deprecated Since 1.1: use docs.create, with the header of the skill in its text.
   */
  "agents.createSkill": { args: AgentsCreateSkillArgs; value: AgentMade };
  /**
   * Tells how a document of Agents stands in each file it is written to on this computer. It is
   * null when the document carries nothing of an assistant. What a file outside Tisty says is told
   * by agents.getDiff, and the words that wait for the person only Tisty shows. Permission
   * `agents.read` (medium) and `docs.read` (minimal). Part of it needs `docs.locked` (medium) too.
   * Since 1.0.
   */
  "agents.get": { args: AgentsGetArgs; value: AgentDoc | null };
  /**
   * Gives the words that wait for the person in a document of Agents, beside the ones before. Both
   * are null when nothing waits. A line that holds a password or a key Tisty knows comes veiled, so
   * what it says is known only to the document. Nothing here approves them: agents.resolveChange
   * asks the person. Permission `agents.resolve` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.getChanges": { args: AgentsGetChangesArgs; value: AgentChanges };
  /**
   * Gives the whole text of a file of an assistant, or of a copy kept of it. Nothing with a
   * password or a key Tisty knows is given. A copy remembers the documents its words came from, and
   * docs.read must reach them all. When nobody can tell which, as for one an earlier Tisty kept, or
   * one of them was deleted for good, it takes docs.locked. Such a copy may hold words of a kind
   * plugins are not shown. Permission `agents.resolve` (critical) and `docs.read` (minimal). Part
   * of it needs `docs.locked` (medium) too. Since 1.0.
   */
  "agents.getCopy": { args: AgentsGetCopyArgs; value: AgentCopy };
  /**
   * Compares what a file of an assistant says now with what Tisty would write there. Nothing comes
   * when both agree. There are more when either is longer than the lines compared. Permission
   * `agents.resolve` (critical) and `docs.read` (minimal). Part of it needs `docs.locked` (medium)
   * too. Since 1.0.
   */
  "agents.getDiff": { args: AgentsGetDiffArgs; value: SomeOfAgentLine };
  /**
   * Gives a hook of Tisty whole, with how it stands in each assistant. A distribution that is not
   * running is never started for it. Permission `agents.hooks` (critical) and `docs.read`
   * (minimal). Part of it needs `platform.wsl` (critical) too. Since 1.0.
   */
  "agents.getHook": { args: AgentsGetHookArgs; value: HookLook };
  /**
   * Tells how often each hook and each skill ran in the last month, or in a part of it for the
   * hooks. Only of the ones whose document docs.read reaches. The WSL distributions of a hook come
   * only with platform.wsl. A hook called in the last month with no call counted comes with calls
   * at 0. Nothing before the mark the person put with agents.setMeterMark counts, in any period.
   * The grade, and how long it takes, are of the version that runs now, whatever the period.
   * Permission `agents.read` (medium) and `docs.read` (minimal). Part of it needs `platform.wsl`
   * (critical) too. Since 1.0.
   */
  "agents.getMeters": { args: AgentsGetMetersArgs; value: AgentsMeters };
  /**
   * Asks the person which side stays when a file of an assistant and its document say something
   * else. Tisty shows what would change, and only their yes does it. Where the assistant already
   * had a skill of its own, theirs leaves it and tisty writes over it. A file longer than the lines
   * compared comes in only for a document written to one place alone, and they read all of it
   * first. Once for a click or a key in the view that asks, within a second, or while one of its
   * commands runs; a yes makes room for one more. Permission `agents.resolve` (critical) and
   * `docs.read` (minimal). Since 1.0.
   */
  "agents.keep": { args: AgentsKeepArgs; value: Answered };
  /**
   * Lists the documents of the AGENTS folder that carry something of an assistant. They come in the
   * order the person gave them in the sidebar. A document docs.read does not reach is left out.
   * Permission `agents.read` (medium) and `docs.read` (minimal). Part of it needs `docs.locked`
   * (medium) too. Since 1.0.
   */
  "agents.list": { args: AgentsListArgs; value: ListOfAgentRow };
  /**
   * Lists what the assistants of this computer proposed to make and waits for the person. A draft
   * is no document yet, so agents.list does not tell it. Its words are shown only by Tisty, when
   * the person opens it with agents.resolveDraft. Permission `agents.read` (medium) and `docs.read`
   * (minimal). Since 1.0.
   */
  "agents.listDrafts": { args: AgentsListDraftsArgs; value: ListOfAgentDraft };
  /**
   * Lists the hooks of Tisty, or the ones found in the files of the assistants. One of Tisty whose
   * document docs.read does not reach is left out. Permission `agents.hooks` (critical) and
   * `docs.read` (minimal). Since 1.0.
   */
  "agents.listHooks": { args: AgentsListHooksArgs; value: ListOfHookListed };
  /**
   * Tells which assistants read the skills that are for all, and which skills fall short. It comes
   * empty until the person says yes to Agents on this computer. Permission `agents.read` (medium)
   * and `docs.read` (minimal). Since 1.0.
   */
  "agents.getReaders": { args: AgentsGetReadersArgs; value: AgentsReaders };
  /**
   * Tells which assistants worked on a task. The task has to be one tasks.read reaches. Permission
   * `agents.sessions` (medium) and `tasks.read` (minimal). Since 1.0.
   */
  "agents.listSessions": { args: AgentsListSessionsArgs; value: AgentSessions };
  /**
   * Tells what the assistants have on this computer that could still come into the AGENTS folder.
   * It names the files and says nothing of what they hold. To bring any, agents.openImport.
   * Permission `agents.read` (medium) and `docs.read` (minimal). Since 1.0.
   */
  "agents.getWaiting": { args: AgentsGetWaitingArgs; value: AgentsWaiting };
  /**
   * Asks the person to change whom a skill is for. All its files move at once, or none. The copies
   * in the folders it leaves stay there, and so does a file already in its new place with other
   * words: the person is told of both. Tisty shows the person every document and file that would
   * change, and only their yes does it, for what was shown alone. Once for a click or a key in the
   * view that asks, within a second, or while one of its commands runs; a yes makes room for one
   * more. Permission `agents.write` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.moveSkill": { args: AgentsMoveSkillArgs; value: Answered };
  /**
   * Settles the skills for every assistant that only some of those found here read. To give them,
   * Tisty asks the person once for all of them, with their names and every file that would change,
   * and only their yes does it, for what was shown alone. To leave them, it asks nothing and writes
   * in no file: left says so from then on in agents.getReaders, and no call takes it back, though
   * they can still be given. Once for a click or a key in the view that asks, within a second, or
   * while one of its commands runs; a yes makes room for one more. Permission `agents.write`
   * (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.resolveShort": { args: AgentsResolveShortArgs; value: Answered };
  /**
   * Opens the dialog where the person picks which rules, skills and memories of their assistants to
   * bring. The plugin names no file and is told of none: only how many came in. Once for a click or
   * a key in the view that asks, within a second, or while one of its commands runs; a yes makes
   * room for one more. Permission `agents.import` (medium). Since 1.0.
   */
  "agents.openImport": { args: AgentsOpenImportArgs; value: AgentsImported };
  /**
   * Tells the folders a skill would be written to, against where it is now. It writes nothing.
   * Permission `agents.read` (medium) and `docs.read` (minimal). Since 1.0.
   */
  "agents.planSkill": { args: AgentsPlanSkillArgs; value: ListOfSkillFolder };
  /**
   * Opens a draft of an assistant for the person to approve or discard it. Tisty shows all it would
   * make and whom it would be for, and they choose. Approving makes its documents, and none runs or
   * is registered with it. Once for a click or a key in the view that asks, within a second, or
   * while one of its commands runs; a yes makes room for one more. Permission `agents.write`
   * (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.resolveDraft": { args: AgentsResolveDraftArgs; value: AgentMade };
  /**
   * Opens what waits in a document of Agents for the person to approve or discard it. Tisty shows
   * the lines and they choose there: no plugin answers for them. A proposal is approved or
   * discarded, and one over a hook can be registered on this computer with the same yes. The rest
   * is approved or left for later. Once for a click or a key in the view that asks, within a
   * second, or while one of its commands runs; a yes makes room for one more. Permission
   * `agents.resolve` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.resolveChange": { args: AgentsResolveChangeArgs; value: Answered };
  /**
   * Asks the person to run a hook once for real, with a sample of what an assistant would send. It
   * registers nothing. They read the script to its end every time, a notice with a button stops it
   * while it runs, and it ends with the call. In a distribution, which starts if it was stopped,
   * what it runs may last until its time is up even so. Once for a click or a key in the view that
   * asks, within a second, or while one of its commands runs; a yes makes room for one more.
   * Permission `agents.hooks` (critical) and `docs.read` (minimal). Part of it needs `platform.wsl`
   * (critical) too. Since 1.0.
   */
  "agents.runHook": { args: AgentsRunHookArgs; value: HookTried };
  /**
   * Looks at the files of the assistants again and writes in them what is missing. It writes only
   * what the person approved before, and changes no switch: what is paused stays paused, and a file
   * the person changed or deleted themselves stays so. Where they have not said yes to Agents on
   * this computer, it opens the first dialog of Agents, and done says that the folder syncs once it
   * closes. A file that changed on both sides, or was left with no document, is asked about in a
   * dialog of Tisty. Once for a click or a key in the view that asks, within a second, or while one
   * of its commands runs; a yes makes room for one more. Permission `agents.write` (critical) and
   * `docs.read` (minimal). Since 1.0.
   */
  "agents.runSync": { args: AgentsRunSyncArgs; value: Answered };
  /**
   * Asks the person whether a rule or a skill applies on this computer. With false the file of a
   * rule stays as it is, and a skill that applied goes with all its documents: the copies nobody
   * changed are deleted, with a backup. Tisty shows the person every document and file that would
   * change, and only their yes does it, for what was shown alone. Once for a click or a key in the
   * view that asks, within a second, or while one of its commands runs; a yes makes room for one
   * more. Permission `agents.write` (critical) and `docs.read` (minimal). Since 1.0.
   */
  "agents.setHere": { args: AgentsSetHereArgs; value: Answered };
  /**
   * Asks the person to change the name of a skill or what it is for, or when a hook runs. What is
   * left out stays as it is, and so does the rest of the document. A header of a skill that is
   * missing or cannot be read is written again with what the call says. A hook goes on running as
   * each computer registered it until the person registers it again. Tisty shows the person the
   * lines and every file that would change, and only their yes does it, for what was shown alone.
   * Once for a click or a key in the view that asks, within a second, or while one of its commands
   * runs; a yes makes room for one more. Permission `agents.write` (critical) and `docs.read`
   * (minimal). Part of it needs `agents.hooks` (critical) too. Since 1.0.
   */
  "agents.setHeader": { args: AgentsSetHeaderArgs; value: Answered };
  /**
   * Asks the person to register a hook in the assistants it names, or to take it out of them. It
   * registers what its document says now. Taken out, the person says whether the entries it was
   * brought from go back. In a distribution, which starts if it was stopped, it does so there. Once
   * for a click or a key in the view that asks, within a second, or while one of its commands runs;
   * a yes makes room for one more. Permission `agents.hooks` (critical) and `docs.read` (minimal).
   * Part of it needs `platform.wsl` (critical) too. Since 1.0.
   */
  "agents.setHook": { args: AgentsSetHookArgs; value: Answered };
  /**
   * Asks the person to take out the entry a hook was brought from, once Tisty runs it, or to put it
   * back. Once for a click or a key in the view that asks, within a second, or while one of its
   * commands runs; a yes makes room for one more. Permission `agents.hooks` (critical) and
   * `docs.read` (minimal). Since 1.0.
   */
  "agents.setHookEntry": { args: AgentsSetHookEntryArgs; value: Answered };
  /**
   * Counts a hook from now on, or all its calls again. It asks for no confirmation. It is a mark of
   * this computer: no call kept is deleted, and it says nothing once 30 days have gone by. Until it
   * is taken away, agents.getMeters counts nothing before it, and neither does Tisty where it warns
   * of a hook. On again, it moves to now. Once for a click or a key in the frame that asks, within
   * a second, or while one of its commands runs. Permission `agents.hooks` (critical) and
   * `docs.read` (minimal). Since 1.0.
   */
  "agents.setMeterMark": { args: AgentsSetMeterMarkArgs; value: Answered };
  /**
   * Pauses the sync with an assistant on this computer, or with all of them, and resumes it. It
   * asks for no confirmation. Pausing touches no file: they stay as they are. Resuming writes what
   * the person approved before, and a file that changed on both sides is left to agents.runSync.
   * Where they have not said yes to Agents on this computer, to resume opens the first dialog of
   * Agents, and done says that it syncs once it closes. Once for a click or a key in the frame that
   * asks, within a second, or while one of its commands runs. Permission `agents.write` (critical)
   * and `docs.read` (minimal). Since 1.0.
   */
  "agents.setSync": { args: AgentsSetSyncArgs; value: Answered };
  /**
   * Gives the block this page draws, or this window works on. In its window it says the words the
   * window last knew: those it opened with, those written from it, or those block.update was
   * refused over as changed. A change made in the document meanwhile is learnt from that refusal.
   * The next block.update goes over the words it gives. Permission `ui.blocks` (minimal). Since
   * 1.0.
   */
  "block.get": { args: BlockGetArgs; value: BlockSaid };
  /**
   * Says the block's window holds words not saved, so Tisty asks before it closes. Tisty asks
   * before the window closes and before it quits. A page that stops holds nothing any more.
   * Permission `ui.blocks` (minimal). Since 1.0.
   * @deprecated Since 1.1: use drafts.hold, with whenClosed as ask, and drafts.drop.
   */
  "block.hold": { args: BlockHoldArgs; value: null };
  /**
   * Opens the block: its window, or what a press on it opens. Once for a click or a key in the
   * block's own frame, within a second. Do not send it for a press on a control of the block's own.
   * Permission `ui.blocks` (minimal). Since 1.0.
   */
  "block.open": { args: BlockOpenArgs; value: null };
  /**
   * Shows the person a change to the block, which Tisty writes once they accept. The answer only
   * says it was heard. What the person decided comes later, as block.decided. Permission
   * `ui.blocks` (minimal). Since 1.0.
   */
  "block.propose": { args: BlockProposeArgs; value: null };
  /**
   * Makes the block as tall as what it draws. Past the limits it stays at them, and a block that
   * keeps growing by itself is held where it got to. Permission `ui.blocks` (minimal). Since 1.0.
   */
  "block.resize": { args: BlockResizeArgs; value: null };
  /**
   * Lends Tisty the drawing, so the person can look at it large among the page's pictures. Tisty
   * keeps the last one, and only as an image. From then on a press on the block while the document
   * is written opens its words in place. Permission `ui.blocks` (minimal). Since 1.0.
   */
  "block.setDrawing": { args: BlockSetDrawingArgs; value: null };
  /**
   * Writes the block in its document, over the words the plugin last knew it by. Those are the ones
   * block.get gave last, or the last ones written from this window. To write over what changed
   * meanwhile, ask block.get first. Permission `blocks.write` (medium). Since 1.0.
   */
  "block.update": { args: BlockUpdateArgs; value: null };
  /**
   * Lists the documents the plugin reaches. Up to 500 at a time, oldest first, without their words.
   * A locked or archived one comes only with docs.locked. A folder that is not there, or out of its
   * reach, gives none. With every, only those that meet it, none when it names a folder or a
   * document out of reach, and apart names the ones nobody can tell yet. They come by age: to show
   * them as the sidebar does, take every page and sort by position. Permission `docs.read`
   * (minimal) or `docs.private` (risky). Part of it needs `docs.locked` (medium) too. Since 1.0.
   */
  "docs.list": { args: DocsListArgs; value: DocsListed };
  /**
   * Reads one document the plugin reaches. A locked or archived document is read only with
   * docs.locked. Permission `docs.read` (minimal) or `docs.private` (risky). Part of it needs
   * `docs.locked` (medium) too. Since 1.0.
   */
  "docs.get": { args: DocsGetArgs; value: DocRead };
  /**
   * Lists the entries of one document the plugin reaches. A day in the diary, a note in the sheet
   * of ideas or in a document seen as notes, and in any other what goes from a heading to the next
   * one. The title and the fields at the top are left out. Up to 200 at a time, in the order of the
   * document, and an answer always holds one at least. A locked or archived document is read only
   * with docs.locked. To a plugin made for 1.1 each entry and each piece comes with an id that
   * lasts and a print of its own, and the title of a note comes apart from its words. Permission
   * `docs.read` (minimal) or `docs.private` (risky). Part of it needs `docs.locked` (medium) too.
   * Since 1.0.
   */
  "docs.listEntries": { args: DocsListEntriesArgs; value: DocEntries };
  /**
   * Draws entries of one document the plugin reaches. HTML ready to put on the page, to be seen
   * with words.css of the sdk: its pictures from an address of the plugin that Tisty serves as the
   * page shows each, its formulas as MathML and its diagrams drawn, in the light or dark Tisty
   * wears now. Up to 20 entries and 8 million characters at a time, and next brings what did not
   * fit or was not ready in time. A task or a document it cites shows the words written in the
   * document. A sound and a film play in place or are a card that opens them, by the computer, and
   * a page never counts on which element brings them. Put it on the page as it comes: with its
   * elements or their attributes taken out or changed, a sound, a film or the preview of a link may
   * stop working. Only loading may be changed, in a picture, to bring it before it is seen. Each
   * address lasts until the plugin closes. A page shows or plays what is there and learns how large
   * and how long it is, but may not read its bytes. A file on a line of its own is a card, and so
   * is a picture only the cloud holds. In a sentence they are links, and so is a picture from the
   * internet: nothing is asked of it. A link to another document also carries data-glance: kept as
   * it is, Tisty shows a preview of that document when the person rests the pointer on the link,
   * and the page is told nothing of it. A widget is a card too. docs.openLink opens what a card
   * stands for. A note among the words of a day keeps its paper, its color, its tilt and its pin or
   * tape. The headings are left out: docs.listEntries says them. Takes no words of the plugin, only
   * entries. Entries go by the ids docs.listEntries gives, and with no print they are drawn as they
   * are now. htmlCharacters counts the characters of the HTML before its diagrams are drawn, so
   * what arrives may be longer, and the first item comes whole even when it alone passes it.
   * Permission `docs.read` (minimal) or `docs.private` (risky). Part of it needs `docs.locked`
   * (medium) too. Since 1.0.
   */
  "docs.draw": { args: DocsDrawArgs; value: DocDrawn };
  /**
   * Lists the folders the plugin reaches. In the person's order. With docs.private alone, the ones
   * that hold a document of its type. Permission `docs.read` (minimal) or `docs.private` (risky).
   * Since 1.0.
   */
  "docs.listFolders": { args: DocsListFoldersArgs; value: ListOfFolderCard };
  /**
   * Opens one link of a document the plugin reads, by its number. Once for a click or a key in the
   * frame that asks, within a second, or once for a command the person ran while it runs. Tisty
   * reads where the link leads from the document, so the plugin never chooses the address. It opens
   * as it does from the page: a document or a task in Tisty, a file in its program, and an address
   * in the browser. Tisty shows the person the whole address first, unless they wrote it or said to
   * always open that site, and the answer says nothing of what they decide. In a document the
   * plugin wrote in they see each one, until they approve what it says, as they do in the page of a
   * task, and so they do of a plugin that may talk with an agent, or ever did, when it is not
   * theirs. Permission `docs.read` (minimal) or `docs.private` (risky), and also `ui.open`
   * (minimal). Part of it needs `docs.locked` (medium) too. Since 1.0.
   */
  "docs.openLink": { args: DocsOpenLinkArgs; value: null };
  /**
   * Puts a text in place of all a document says. Only while print names what it says now. Tisty
   * keeps what it said before in its history, and tells the person unless the entry is their own.
   * Permission `docs.write` (medium). Since 1.0.
   */
  "docs.update": { args: DocsUpdateArgs; value: DocWritten };
  /**
   * Adds a text at the end of a document. Tisty keeps what it said before in its history, and tells
   * the person unless the entry is their own. In one an assistant obeys, only for a plugin that may
   * add in the folder of assistants itself, and the person reads it whole before it is written.
   * With no click or key of the person, a plugin with reviews.propose leaves it waiting for them,
   * and the answer names it in review; they read it as it would be when they open it. Permission
   * `docs.write` (medium) or `docs.add` (medium). Part of it needs `reviews.propose` (minimal) too.
   * Since 1.0.
   */
  "docs.append": { args: DocsAppendArgs; value: DocAgreed };
  /**
   * Adds an entry to a type, the way that type is written. Under today for a type written by days,
   * or one more for a type written by entries. It is the person's own word when they pressed or
   * typed in the sheet of the plugin they chose for that type right before, once for each write, or
   * when its words are the ones they wrote in the quick capture. In a document that is there
   * already, it is only while that sheet shows that very document. Otherwise it is the plugin's,
   * and in a type written by days its words go under the minute and the plugin's name. A note under
   * a day holds up to 140 characters, and an entry as many as its type takes. With doc in place of
   * kind, it goes in any document docs.listEntries reads: a note where the document is seen as
   * notes, and a section anywhere else. A document written by days takes its entries by kind. No
   * byte of the others changes, and the answer names the new one by an id that lasts. Permission
   * `docs.write` (medium) or `docs.add` (medium). Since 1.0.
   */
  "docs.addEntry": { args: DocsAddEntryArgs; value: DocWritten };
  /**
   * Creates a document in a folder the plugin reaches, or loose. Loose is only for a plugin that
   * reaches every document: one kept to a folder has to name it. Tisty tells the person. One whose
   * header has agent is for an assistant: only a plugin that may add in the folder of assistants
   * itself makes it, once the person read it whole and said yes. Left out, its folder is the one
   * its header asks for, and there on-{computer} stands for this computer. With no click or key of
   * the person, a plugin with reviews.propose leaves it waiting for them, and the answer names it
   * in review; they read it as it would be when they open it. Permission `docs.write` (medium) or
   * `docs.add` (medium). Part of it needs `reviews.propose` (minimal) too. Since 1.0.
   */
  "docs.create": { args: DocsCreateArgs; value: DocAgreed };
  /**
   * Lifts the mark an assistant left on an idea. The words stay as they are. Permission
   * `docs.write` (medium). Since 1.0.
   */
  "docs.unflag": { args: DocsUnflagArgs; value: DocWritten };
  /**
   * Moves an entry from a document written by entries, such as the ideas, or shown as notes, to a
   * task, another document or the diary. It is written there first and taken off here next, so it
   * may be in both places, never in none: removed says which. A task also needs tasks.write, and is
   * the person's. It is the person's own word on the terms docs.addEntry says. In a task, its words
   * are read as Tisty reads the ones a person captures: a date, a tag or the name of a list there
   * is becomes the task's. With no kind it stays in its document and goes before another, and no
   * byte of the others changes: a section goes with the ones under it, a note goes among the notes
   * or between the entries it can be in, and a day stays by its date. Permission `docs.write`
   * (medium). Part of it needs `tasks.write` (medium) too. Since 1.0.
   */
  "docs.moveEntry": { args: DocsMoveEntryArgs; value: EntryMoved };
  /**
   * Puts other words in one entry of a document, or in one piece of it. In any document
   * docs.listEntries reads, the diary too. A whole entry keeps its heading and its notes, which go
   * after the words; the words of others in it go with the ones it had. A note keeps its day, its
   * colour and its side. Once for each click or key in the sheet of the plugin, within a second.
   * Tisty keeps what the document said before in its history. It is the person's own word on the
   * terms docs.addEntry says. Its words, its colour and its mark change apart: what is left out
   * stays, and no other byte of the document changes. In a plugin made for 1.1 a note keeps its
   * title too, and only a type no plugin rewrites whole asks for the click or the key. Permission
   * `docs.write` (medium). Since 1.0.
   */
  "docs.updateEntry": { args: DocsUpdateEntryArgs; value: DocWritten };
  /**
   * Asks the person to take one entry out of a document, or one piece of it. Tisty shows the person
   * the lines that would go, and only their yes takes them out. A whole entry goes with its
   * heading, and a day with the last of its pieces, unless keepNotes leaves its notes. Once for a
   * click or a key in the sheet of the plugin, within a second. Tisty keeps what the document said
   * before in its history. No other byte of the document changes, but for the blank lines the entry
   * leaves behind. Permission `docs.write` (medium). Since 1.0.
   */
  "docs.deleteEntry": { args: DocsDeleteEntryArgs; value: EntryDeleted };
  /**
   * Searches the documents the plugin reads, best match first. It looks in titles and words with
   * Tisty's own search, and never says that something out of reach matched. A locked or archived
   * document is found only with docs.locked. In titles alone it counts for no limit, and a blank
   * query gives what was changed last. Permission `docs.read` (minimal) or `docs.private` (risky).
   * Part of it needs `docs.locked` (medium) too. Since 1.0.
   */
  "docs.search": { args: DocsSearchArgs; value: SomeOfDocFound };
  /**
   * Finds the plugin's own blocks in the documents it reads. The mermaid and mmd blocks are the
   * plugin's own only while it draws them, and so are those of a language that is nobody's, such as
   * csv: the person says who draws each. An archived document is never looked at, and a locked one
   * only with docs.locked. Permission `docs.read` (minimal) or `docs.private` (risky), and also
   * `ui.blocks` (minimal). Part of it needs `docs.locked` (medium) too. Since 1.0.
   */
  "docs.listBlocks": { args: DocsListBlocksArgs; value: SomeOfBlockFound };
  /**
   * Asks the person for files outside Tisty the manifest names, and waits for their answer. Once
   * for a click or a key in the view that asks, within a second, or while one of its commands runs;
   * a yes makes room for one more. It answers at once when there is nothing left to ask. A no
   * stands until Tisty opens again, and so does a name the person left out or took back. The plugin
   * learns which names it may use, never where they are. Permission `linked.status` (medium) or
   * `linked.read` (critical) or `linked.write` (critical) or `linked.resolve` (critical). Since
   * 1.0.
   * @deprecated Since 1.1: use places.ask.
   */
  "linked.ask": { args: LinkedAskArgs; value: LinkedApproved };
  /**
   * Tells how the files the plugin wrote outside Tisty stand. It never says a word, a size or a
   * print of what the file holds now. A file the person no longer approves is left out. Permission
   * `linked.status` (medium) or `linked.read` (critical) or `linked.write` (critical) or
   * `linked.resolve` (critical). Since 1.0.
   */
  "linked.check": { args: LinkedCheckArgs; value: ListOfLinkedStatus };
  /**
   * Reads a file outside Tisty the person approved. It is judged on the file as it stands then, not
   * on an earlier list. Permission `linked.read` (critical). Since 1.0.
   * @deprecated Since 1.1: use files.read, and secrets.pass for the passwords and keys it covers.
   */
  "linked.get": { args: LinkedGetArgs; value: LinkedText };
  /**
   * Lists the files outside Tisty the person approved for the plugin on this computer. It follows
   * no link. A name the system keeps from Tisty comes in barred, and with nothing left to list the
   * call is refused instead. Permission `linked.read` (critical). Since 1.0.
   */
  "linked.list": { args: LinkedListArgs; value: LinkedList };
  /**
   * Asks the person to write documents into files outside Tisty, or to take away files the plugin
   * wrote. Tisty works out the bytes and shows what changes; the plugin learns only how each file
   * ended. All go in one question, where the person may leave out any of them, and one that cannot
   * be written stops no other. One alone that cannot be asked for is refused as a call; one that
   * was ends as done, declined or failed, and its item tells why. It is asked for as linked.ask is.
   * A change the person said no to is not asked for again, and after three noes in a row nothing
   * is, until the person runs a command of the plugin or Tisty opens again: both are answered as
   * declined. Permission `linked.write` (critical). Part of it needs `docs.read` (minimal) too.
   * Since 1.0.
   * @deprecated Since 1.1: use mirror.set to write, and mirror.drop with remove to take away.
   */
  "linked.propose": { args: LinkedProposeArgs; value: LinkedChanged };
  /**
   * Asks the person to settle files the plugin wrote that moved outside Tisty. They are asked for,
   * and end, as those of linked.propose. To write the document over the file again, propose it.
   * Leaving a file as it is, with neither, asks nothing. Permission `linked.resolve` (critical).
   * Part of it needs `docs.read` (minimal) and `docs.write` (medium) too. Since 1.0.
   */
  "linked.resolve": { args: LinkedResolveArgs; value: LinkedChanged };
  /**
   * Reads the links between the tasks and the documents the plugin reaches. With the tags and the
   * files beside them. It is null while Tisty has not read the links yet. Permission `links.read`
   * (minimal). Since 1.0.
   */
  "links.getNetwork": { args: LinksGetNetworkArgs; value: Network | null };
  /**
   * Reads what is beside one task or document. It names only what the plugin reaches. It is null
   * for a tag or a file, and while Tisty has not read the links yet. relations says in one list
   * what partOf, parts, origin, born, ideasFrom, ideas, pageOf, pages, languages, tags, files,
   * cites, mentions, citedBy and mentionedBy say apart. Permission `links.read` (minimal). Since
   * 1.0.
   */
  "links.getCard": { args: LinksGetCardArgs; value: LinkCard | null };
  /**
   * Reads the size of a file beside something the plugin reaches.  Permission `links.read`
   * (minimal). Since 1.0.
   */
  "links.getFile": { args: LinksGetFileArgs; value: FileFacts };
  /**
   * Reads a small picture of a file beside something the plugin reaches. Tisty draws it anew from
   * the picture, and never hands over the file. It is null for what is no picture, for one Tisty
   * cannot draw anew, as an SVG or an AVIF, and for a file that is not on this computer. One that
   * only the cloud holds is brought down when the page is in sight and the person pressed in it in
   * the last second, one for each press; if it takes longer than the call, a later one finds it
   * here. Permission `links.read` (minimal). Since 1.0.
   */
  "links.getPreview": { args: LinksGetPreviewArgs; value: Preview | null };
  /**
   * Copies the whole path of one place of the document, for the person to open it. Once for a click
   * or a key in the card, within a second, and never out of the card. Tisty puts the person's own
   * folder where the plugin sees {home}, and the plugin never receives the whole path. Permission
   * `ui.cards` (minimal) and `ui.copy` (medium). Since 1.0.
   */
  "card.copyPath": { args: CardCopyPathArgs; value: null };
  /**
   * Opens Tisty's own menu of one place: of the document, to pause or resume it, or of the plugin,
   * to copy its path, show it in its folder or pause what its mirrors take there. It opens once for
   * a click or a key in the card, within a second, and never out of the card. Tisty draws it, names
   * the place and does what the person chooses. It answers the same whatever they choose, or if
   * there is nothing to choose there. Permission `ui.cards` (minimal). Since 1.0.
   */
  "card.openMenu": { args: CardOpenMenuArgs; value: null };
  /**
   * Says how tall the plugin's card over a document is. Say it once the card is drawn and after
   * each card.changed. A page with no height is one the browser slows down, so measure it there and
   * then, not when it is told of a new size. Tisty keeps the height for each document and opens it
   * so the next time. Permission `ui.cards` (minimal). Since 1.0.
   */
  "card.resize": { args: CardResizeArgs; value: null };
  /**
   * Opens the document under the card for the person to write in it, or leaves it for reading. Once
   * for a click or a key in the card, within a second, and never out of the card. What is written
   * stays with Tisty: the card is told in card.changed whether the person is writing. Permission
   * `ui.cards` (minimal). Since 1.0.
   */
  "card.setEditing": { args: CardSetEditingArgs; value: null };
  /**
   * Sends a request to a host the person approved. Tisty sends it, since a frame reaches nothing by
   * itself. A redirect is followed only to another approved host, and with a secret only to its
   * own: to any other, the answer is the redirect itself, with its location. A GET or a HEAD that
   * gets no whole answer goes again by itself, twice at most and within the same time. Anything
   * else goes once, and may have reached the host though it fails, so think before sending it
   * again. A file goes as files.read would give its bytes, with passwords and keys always covered,
   * even those the person let the plugin read as they are. One they said to leave out is refused.
   * Once a plugin has talked with an agent, the person sees each request whole and lets it out, and
   * so with each place it is sent on to, however long they take, and none goes again by itself. A
   * no to one of those leaves the redirect as the answer, since the request before it did go.
   * Permission `network.fetch` (risky) or `network.site` (risky) or `network.local` (risky) or
   * `network.signIn` (risky). Since 1.0.
   */
  "network.fetch": { args: NetworkFetchArgs; value: Fetched };
  /**
   * Shows a notice of the system under the plugin's own name. None goes out while the person writes
   * in focus mode. A newer one of the plugin takes the place of the last. Permission `notices.show`
   * (medium). Part of it needs `ui.open` (minimal) and `ui.views` (minimal) too. Since 1.0.
   */
  "notices.show": { args: NoticesShowArgs; value: Shown };
  /**
   * Has Tisty ask the person for what a method lacks, and answers with what it lacks after that. In
   * a dialog of Tisty's own. Once for a click or a key in the view that asks, within a second, or
   * while one of its commands runs; a yes makes room for one more. Each thing is asked for once
   * until Tisty opens again. Past the limit, or when what lacks can never be given or is the
   * notices the person turned off, it asks nothing and answers what lacks. No permission. Since
   * 1.0.
   */
  "permissions.ask": { args: PermissionsAskArgs; value: Lacking };
  /**
   * Tells what a method would lack if it were called now. With it an option can be left out, or
   * explained before it is offered. It brings up no question. No permission. Since 1.0.
   */
  "permissions.check": { args: PermissionsCheckArgs; value: Lacking };
  /**
   * Lists every Linux the person has on Windows. It reads what is registered and what runs, and
   * starts none. Permission `platform.wsl` (critical). Since 1.0.
   */
  "platform.listWsl": { args: PlatformListWslArgs; value: ListOfWslDistro };
  /**
   * Asks the person to run a script once on this computer. They read it whole every time, with what
   * it is sent, its variables and the folder it works in, and a yes is never remembered. When it
   * ends, or the plugin or Tisty does, Tisty ends what it started too, but for what steps out on
   * purpose. A password or a key in what it is sent is told to the person, who decides, and never
   * to the plugin. Permission `processes.run` (critical). Part of it needs `platform.wsl`
   * (critical) too. Since 1.0.
   */
  "processes.run": { args: ProcessesRunArgs; value: ProcessEnded };
  /**
   * Reads what the person chose for this plugin. Every setting its manifest names, each with its
   * default where nothing was chosen. What each may be is told by its kind in the manifest: true or
   * false for a toggle, a text for a choice or a text, a number for a number, the id of a folder or
   * a list, or null with none. Of a secret, only true or false: whether there is one for its host.
   * Only the person writes them. When one changes, Tisty calls the plugin with settings.changed.
   * Permission `settings.own` (minimal). Since 1.0.
   */
  "settings.get": { args: SettingsGetArgs; value: Readonly<Record<string, unknown>> };
  /**
   * Says what the sheet holds and has not saved, so Tisty can save it if the page goes. Say it at
   * each change, before its docs.update, and null once nothing is left. If the page goes before
   * that write lands, Tisty makes it, under the same rules; refused, the words wait for the person.
   * In the diary it is refused: its days are changed one by one, so keep what is not saved yet in
   * the plugin's own store. Permission `ui.sheets` (medium) or `ui.sheets-others` (risky). Since
   * 1.0.
   * @deprecated Since 1.1: use drafts.hold and drafts.drop.
   */
  "sheet.hold": { args: SheetHoldArgs; value: null };
  /**
   * Reads what the plugin kept under a name. What a plugin keeps is its own and stays on this
   * computer, or goes to the person's others when it was kept with sync. A name is one for each
   * thing it hangs from. Permission `store.own` (minimal) or `store.synced` (minimal). Since 1.0.
   */
  "store.get": { args: StoreGetArgs; value: Stored };
  /**
   * Keeps something under a name, in place of what was there. With sync it goes to the person's
   * other computers: of two that keep the same name, the last one stands, and two that keep
   * different names never step on each other. Tisty holds each version of it for good, so keep what
   * is settled, not each step on the way. Kept again with sync as false, it stays here and leaves
   * the others. What hangs from a task that repeats goes on with its next turn, when it is synced.
   * Permission `store.own` (minimal) or `store.synced` (minimal). Since 1.0.
   */
  "store.set": { args: StoreSetArgs; value: null };
  /**
   * Lets go of what the plugin kept under a name. Every other name stays as it is. Permission
   * `store.own` (minimal) or `store.synced` (minimal). Since 1.0.
   */
  "store.delete": { args: StoreDeleteArgs; value: Deleted };
  /**
   * Lists the names the plugin kept something under. In alphabetical order. Permission `store.own`
   * (minimal) or `store.synced` (minimal). Since 1.0.
   */
  "store.list": { args: StoreListArgs; value: ListOfKey };
  /**
   * Tells how this computer syncs and when it last did. It never tells where, with whom or under
   * which account. Permission `sync.read` (medium). Since 1.0.
   */
  "sync.check": { args: SyncCheckArgs; value: SyncState };
  /**
   * Sets out a round of sync, both ways, as one of Tisty's own. Only while a command of the plugin
   * runs or its view is in front, and only when Tisty itself would sync. One held back or with
   * nothing to sync through does not count for the day. Permission `sync.run` (risky). Since 1.0.
   */
  "sync.run": { args: SyncRunArgs; value: RoundRun };
  /**
   * Lists the tasks the plugin reaches. Up to 500 at a time, oldest first. One that was dropped, or
   * put out of sight, is never told. A list that is not there, or out of its reach, gives none. So
   * does a filter that names a task out of its reach. Permission `tasks.read` (minimal). Since 1.0.
   */
  "tasks.list": { args: TasksListArgs; value: ListOfTaskCard };
  /**
   * Reads one task whole: its description, its steps and its page. An open one or a done one.
   * Permission `tasks.read` (minimal). Part of it needs `docs.read` (minimal) too. Since 1.0.
   */
  "tasks.get": { args: TasksGetArgs; value: TaskRead };
  /**
   * Lists the lists of tasks the plugin reaches. In the person's order. Permission `tasks.read`
   * (minimal). Since 1.0.
   */
  "tasks.listLists": { args: TasksListListsArgs; value: ListOfListCard };
  /**
   * Creates a task of the person's in a list the plugin reaches. From then on the plugin only
   * leaves notes on it, as on any other of theirs. A plugin kept to one list has to name it. Tisty
   * writes it as this computer's agent, signed by the plugin, and tells the person. With a source
   * that has a task already, open or done, it writes nothing and gives that one back; one the
   * person deleted or dropped is not made again. Where two computers make it before either syncs,
   * Tisty may keep only one, or leave both: called again with the same source, it gives back one
   * that stands. Permission `tasks.write` (medium). Part of it needs `notices.show` (medium) too.
   * Since 1.0.
   */
  "tasks.create": { args: TasksCreateArgs; value: TaskWritten };
  /**
   * Leaves a note in a task's journal. Also on a task of the person's. Tisty writes it as this
   * computer's agent and tells the person. Permission `tasks.write` (medium). Since 1.0.
   */
  "tasks.addNote": { args: TasksAddNoteArgs; value: NoteWritten };
  /**
   * Lists the notes in a task's journal. Newest first, each cut past 10,000 characters. A secret
   * Tisty knows by its shape comes cut out. Permission `tasks.journal` (medium) and `tasks.read`
   * (minimal). Since 1.0.
   */
  "tasks.listNotes": { args: TasksListNotesArgs; value: ListOfTaskNote };
  /**
   * Lists the pull requests, issues and pending items filed on a task. Each comes as it stands now.
   * Permission `tasks.journal` (medium) and `tasks.read` (minimal). Since 1.0.
   */
  "tasks.listRecords": { args: TasksListRecordsArgs; value: ListOfTaskRecord };
  /**
   * Searches the tasks the plugin reads, open and done. It finds a task by what tasks.get tells of
   * it: its title, description, tags, steps and, where docs.read reaches it, its page. It never
   * says that something out of reach matched. Permission `tasks.read` (minimal). Part of it needs
   * `docs.read` (minimal) too. Since 1.0.
   */
  "tasks.search": { args: TasksSearchArgs; value: SomeOfTaskFound };
  /**
   * Says which rows a folder shows in the sidebar: one of Tisty's own, or one the person has the
   * plugin show. Tisty draws them. The words come from the manifest: only the names of its groups
   * and notes are free. A row that names what the plugin may not read, or what is not under the
   * root, is left out without a word, and a document of the folder that no row names goes at the
   * end, so none is hidden. Tisty keeps the last tree on this computer and shows it when it opens,
   * until the plugin is turned off, removed or updated. One plugin draws a folder at a time:
   * Tisty's own first, and otherwise the first by its id. Permission `ui.trees` (minimal). Part of
   * it needs `ui.commands` (minimal) too. Since 1.0.
   */
  "tree.show": { args: TreeShowArgs; value: null };
  /**
   * Copies the link of a task or a document, a text or an image for the person to paste. Once for a
   * click or a key in the frame that asks, within a second. A link is answered the same whether or
   * not it was copied, so a plugin learns nothing it could not read. Permission `ui.copy` (medium).
   * Since 1.0.
   */
  "ui.copy": { args: UiCopyArgs; value: null };
  /**
   * Goes back where the person was before the plugin's view. As Escape does in Tisty's own views.
   * One that stands beside what the person has open is closed, and what they had open stays. It
   * does nothing out of a view. Permission `ui.views` (minimal). Since 1.0.
   */
  "ui.leave": { args: UiLeaveArgs; value: null };
  /**
   * Opens a task, a document, its earlier versions, a tag, a file, the plugin's own settings, the
   * page of its folder or one of its views in Tisty. It answers the same whether or not there is
   * such a thing, so a plugin learns nothing it could not read. A file, the earlier versions of a
   * document, the plugin's own settings and its views open only right after the person presses
   * something in the page. The earlier versions of a document the plugin does not read open too
   * where it has history.restore, which is enough by itself for them. Permission `ui.open`
   * (minimal) or `history.restore` (medium). Part of it needs `ui.views` (minimal) too. Since 1.0.
   */
  "ui.open": { args: UiOpenArgs; value: null };
  /**
   * Saves a file the plugin made where the person says, in Tisty's own dialog. Once for a click or
   * a key in the frame that asks, within a second. Given text, Tisty paints a png or a jpg from the
   * SVG, at twice its size where that fits and a jpg on white; an svg is saved without what it
   * could run or fetch. Given bytes, Tisty checks that the file is of the kind it says and brings
   * nothing that runs before it asks the person where, and does not answer for what it says. Given
   * a table, Tisty writes the file, where no words are ever read as a formula. The dialog names the
   * plugin. The plugin is never told where it was saved. Permission `ui.save` (medium). Since 1.0.
   */
  "ui.save": { args: UiSaveArgs; value: Answered };
  /**
   * Shows, hides, disables, marks or counts the plugin's own entries. Only what its manifest
   * declares, and never the name of an entry nor its reason, which come from the manifest. It lasts
   * while the plugin is on, so a plugin says it again when it starts. What is in a block's window
   * changes from the page of that window and only there: each window has its own. Permission
   * `ui.bars` (minimal) or `ui.views` (minimal) or `ui.sheets` (medium) or `ui.sheets-others`
   * (risky). Part of it needs `ui.blocks` (minimal) and `ui.commands` (minimal) too. Since 1.0.
   */
  "ui.setItems": { args: UiSetItemsArgs; value: null };
  /**
   * Tells what happened to some things: how often each changed, was read or run, and by whom. It
   * needs what reading each thing needs. Day by day, with no gaps. They are facts, and what Tisty
   * thinks of them comes apart in notes, score and parts. Runs and reads are kept for thirty days,
   * and only those of this computer. Nothing is told of the time the plugin could not have read a
   * thing, and what is not known is null, never zero. One that is not there, is out of reach or is
   * of a kind the plugin lacks the permission to read comes with a null activity. Any other refusal
   * is of the whole call, and so is lacking the permission for everything asked for. Permission
   * `activity.read` (medium). Part of it needs `docs.read` (minimal) and `docs.private` (risky) and
   * `tasks.read` (minimal) and `tasks.journal` (medium) and `history.read` (risky) and
   * `platform.wsl` (critical) too. Since 1.1.
   */
  "activity.get": { args: ActivityGetArgs; value: Activities };
  /**
   * Asks Tisty to wake the plugin at a time, once or again and again, or to stop. The person sees
   * it in Settings and may turn it off there: from then on it is declined, under that name. Only an
   * open page sets the first one, so a plugin whose page nothing else opens says awake in its
   * manifest. All the alarms of a plugin wake it a limited number of times a day, and what does not
   * fit comes once the next day. Permission `clock.own` (minimal). Since 1.1.
   */
  "clock.set": { args: ClockSetArgs; value: Opened };
  /**
   * Lists the alarms the plugin has set. Its own and no other's. One that has come and does not
   * repeat is not there, and one the person turned off is. Permission `clock.own` (minimal). Since
   * 1.1.
   */
  "clock.list": { args: ClockListArgs; value: ListOfClockAlarm };
  /**
   * Tells whether some programs are on this computer. Only those its permission names in the
   * manifest, which the person read before their yes. It never says where a program is, nor its
   * version, nor what else is installed, and nothing is run. Tisty looks where a terminal of the
   * person would, and in the usual folders of what installs programs. A folder that does not answer
   * within three seconds, as one of a network that is gone, is left out. Permission
   * `device.programs` (medium). Since 1.1.
   */
  "device.findPrograms": { args: DeviceFindProgramsArgs; value: ListOfDeviceProgram };
  /**
   * Records sound or takes a photo, and keeps it as a file inside Tisty. A window of Tisty records:
   * it says who asks, a sign is in sight while it goes on, and the person stops it when they want.
   * The plugin learns of the file only once the person accepts it, and closing the page that asked
   * ends it. Once the person accepts, the file stays in Tisty even if that page closes before the
   * answer comes. Nothing uses the file until the plugin puts it in a document or a task.
   * Permission `device.record` (risky). Since 1.1.
   */
  "device.record": { args: DeviceRecordArgs; value: Settled };
  /**
   * Holds what the person is writing, so nothing is lost before it is saved. For a document, an
   * entry, the block a window has open, or an entry that is not there yet. Tisty shares it among
   * windows: what two of them type is put together where it fits, and is two drafts where it does
   * not. Once the page closes it does what whenClosed says. Each place needs its own permission:
   * docs.write for a document or an entry, which the plugin has to read too, ui.blocks or
   * blocks.write for a block and docs.add for what is not there yet. Permission `docs.add` (medium)
   * or `docs.write` (medium) or `blocks.write` (medium) or `ui.blocks` (minimal). Since 1.1.
   */
  "drafts.hold": { args: DraftsHoldArgs; value: DraftCard };
  /**
   * Lists what the plugin holds and has not saved. The last one written goes last. What lost its
   * place comes too. Those of a place the plugin lacks the permission for do not. Permission
   * `docs.add` (medium) or `docs.write` (medium) or `blocks.write` (medium) or `ui.blocks`
   * (minimal). Since 1.1.
   */
  "drafts.get": { args: DraftsGetArgs; value: ListOfDraftCard };
  /**
   * Saves what is held. If somebody else wrote meanwhile, Tisty puts both together and changes no
   * byte nobody touched. When it cannot, or the draft is whole, it answers waiting and the draft
   * stays. An entry of a type no plugin rewrites whole goes in only when the person typed all that
   * is held. A block needs blocks.write: without it the draft stays. Permission `docs.add` (medium)
   * or `docs.write` (medium) or `blocks.write` (medium). Since 1.1.
   */
  "drafts.save": { args: DraftsSaveArgs; value: Settled };
  /**
   * Lets go of what is held, without saving it.  Permission `docs.add` (medium) or `docs.write`
   * (medium) or `blocks.write` (medium) or `ui.blocks` (minimal). Since 1.1.
   */
  "drafts.drop": { args: DraftsDropArgs; value: Settled };
  /**
   * Asks the person for files or a folder outside Tisty. Choosing is giving: there is no second
   * question, and the picker says what the plugin will do there. The plugin gets a name for each,
   * never where it is. Permission `files.pick` (medium) or `files.read` (risky) or `mirror.in`
   * (risky) or `mirror.out` (critical) or `mirror.obeyed` (critical) or `mirror.runnable`
   * (critical). Part of it needs `platform.wsl` (critical) too. Since 1.1.
   */
  "places.ask": { args: PlacesAskArgs; value: PlacesChosen };
  /**
   * Lists the places outside Tisty the person chose for the plugin. Each says how it stands on this
   * computer now: one whose folder is gone, or whose Linux distribution is not running, comes too.
   * No permission. Since 1.1.
   */
  "places.list": { args: PlacesListArgs; value: ListOfPlaceCard };
  /**
   * Lists the files of a place, a document, a task or a folder. Those of a place need files.read,
   * or files.pick when it is files chosen for once, and those kept inside Tisty need
   * files.attached. What a link leads out to, what keeps passwords or keys and what the system asks
   * the person about are left out. A page may come with fewer files, even none, and still have a
   * next. A file kept inside Tisty that is also used by something the person hid from plugins, a
   * locked document or a private one without its permission, is hidden with it. A file just put in
   * a document takes a few seconds to be told, and the call waits while Tisty has not yet looked at
   * what each document uses. Sizes, dates and types come in the person's language too. Permission
   * `files.pick` (medium) or `files.attached` (medium) or `files.read` (risky). Since 1.1.
   */
  "files.list": { args: FilesListArgs; value: ListOfFileCard };
  /**
   * Reads a file, in the form the plugin asks for. Tisty knows the formats, so the plugin does not.
   * A file of a place needs files.read, or files.pick when it is files chosen for once; one kept
   * inside Tisty needs files.attached for a preview and files.attached-content for the rest, and is
   * hidden with anything that uses it and the person hid from plugins. Passwords and keys come
   * covered, and veiled counts them. With secrets.pass the person is asked, however long they take,
   * whether they come covered, are left out or come as they are, and what they say holds for that
   * file while the page stays open and the file does not change, unless they choose to keep it for
   * longer: once they come as they are, veiled no longer counts them. It covers what it knows, and
   * a password made of common words may still show. The name of a file kept inside Tisty holds a
   * short print of all it says, so a very weak password that is the only thing covered could be
   * guessed from it. The print tells whether that file changed on this computer, and serves for
   * nothing else. Bytes that read as text come covered too, and a file that mixes two ways to write
   * letters is refused when one of them would uncover something. Permission `files.pick` (medium)
   * or `files.attached` (medium) or `files.read` (risky) or `files.attached-content` (risky). Part
   * of it needs `secrets.pass` (critical) too. Since 1.1.
   */
  "files.read": { args: FilesReadArgs; value: FileRead };
  /**
   * Keeps a file inside Tisty, and tells how to show it in a document. The person is told, with a
   * way to undo it while nothing uses it. It is in no document until something writes what cite
   * says. The same bytes the plugin brought before, or already sees, are not kept twice, and then
   * nobody is told. Permission `files.add` (medium). Part of it needs `files.pick` (medium) and
   * `files.read` (risky) too. Since 1.1.
   */
  "files.add": { args: FilesAddArgs; value: FileAdded };
  /**
   * Changes the fields, the tags and the folder of documents, and leaves their words alone. All of
   * them, or none. The person is told once, with a way to undo it. The fields that say what a
   * document is, such as kind, are not a plugin's to change, and tags have addTags and removeTags.
   * Any change to the header of a document written for an assistant, whom it is for among them, is
   * shown to the person first with every file it reaches, and only for a plugin let into the folder
   * of assistants itself: then nothing of the call is written before they say yes, and there is no
   * undo. With no click or key of the person, a plugin with reviews.propose leaves it waiting for
   * them, and the answer names it in review; they read it as it would be when they open it. A try
   * says nothing of a place that is already taken, only the call itself does. Permission
   * `docs.organize` (medium). Part of it needs `reviews.propose` (minimal) too. Since 1.1.
   */
  "docs.setFields": { args: DocsSetFieldsArgs; value: Settled };
  /**
   * Moves documents to a folder, changes their order or puts them away. All of them, or none. The
   * person is told once, with a way to undo it. Taking one out of the archive needs docs.locked
   * too: without it, it is out of the reach of the plugin. One an assistant obeys goes only for a
   * plugin let into the folder of assistants itself, and the person is shown first where it goes
   * and who reads it there: then nothing of the call is done before they say yes, and there is no
   * undo. With no click or key of the person, a plugin with reviews.propose leaves it waiting for
   * them, and the answer names it in review; they read it as it would be when they open it.
   * Permission `docs.organize` (medium). Part of it needs `docs.locked` (medium) and
   * `reviews.propose` (minimal) too. Since 1.1.
   */
  "docs.move": { args: DocsMoveArgs; value: Settled };
  /**
   * Makes a folder. The person is told, with a way to undo it. One with that name in the same place
   * is not made twice: it is told as made. Permission `docs.organize` (medium). Since 1.1.
   */
  "docs.createFolder": { args: DocsCreateFolderArgs; value: Settled };
  /**
   * Takes entries out of a document, one or several at once. All of them, or none. Tisty asks
   * nothing: it tells the person how many went and from which document, with a way to undo it that
   * puts each back in its place, beside whatever was written since. A whole entry goes with its
   * heading, and a day with the last of its pieces. No other byte of the document changes, but for
   * the blank lines they leave behind. In a type no plugin rewrites whole, only right after a click
   * or a key in the sheet of the plugin. docs.deleteEntry asks first. Permission `docs.write`
   * (medium). Since 1.1.
   */
  "docs.removeEntries": { args: DocsRemoveEntriesArgs; value: Settled };
  /**
   * Keeps a version of a document or of a file of a place. The person sees what is kept of a
   * document in Settings, and may delete it there. history.keep is enough. Of a document of a type
   * kept apart, docs.private for that type is asked for too. A plugin that may read neither the
   * document nor its history is not told which version it is nor whether it had another name, which
   * stays. Nor may it pass a version of a document to give it a name. With history.read too, it may
   * read the version it kept, which says what the item said then. That of a file of a place chosen
   * for good to read or to write stays on this computer, with those Tisty keeps each time it writes
   * over it: 20 of them, and 20 more with a name. A place only to bring from takes mirror.in, and a
   * mirror of the plugin that keeps the file now. For a file, history.keep is asked for with no
   * folder and when is only now: to keep one each time it changes, call this each time
   * places.changed tells of its folder, which takes files.hear and files.read. Permission
   * `history.keep` (minimal). Part of it needs `history.read` (risky) and `docs.private` (risky)
   * and `mirror.in` (risky) too. Since 1.1.
   */
  "history.keep": { args: HistoryKeepArgs; value: Settled };
  /**
   * Lists the versions there are of a document or of a file of a place, the latest first.
   * history.read is enough. Of a document of a type kept apart, docs.private for that type is asked
   * for too. Held to a folder, or beside a docs.read held to one, it reaches no further than that
   * folder. Of a file of a place chosen for good to read or to write, those Tisty kept each time it
   * wrote over it, which stay on this computer. A place only to bring from takes mirror.in, and a
   * mirror of the plugin that keeps the file now. None that came from a document whose history it
   * may not see. When the plugin does not read the file, none that came from a document that is
   * nowhere any more either, nor, held to a folder, from no document. Those left out are not told
   * of. Versions that read the same once their passwords and keys are covered are told as one. They
   * are given though the place does not open now; with none to give, it is refused by what keeps
   * the place from opening. Those of a file cannot be watched. Permission `history.read` (risky).
   * Part of it needs `docs.private` (risky) and `mirror.in` (risky) too. Since 1.1.
   */
  "history.list": { args: HistoryListArgs; value: ListOfVersionCard };
  /**
   * Reads what a document or a file of a place said in one of its versions. history.read is enough.
   * Of a document of a type kept apart, docs.private for that type is asked for too. A file of a
   * place only to bring from takes mirror.in, and a mirror of the plugin that keeps the file now. A
   * version that says what the document says now is missing for a plugin that may not read it,
   * unless it kept it. Passwords and keys come covered. Permission `history.read` (risky). Part of
   * it needs `docs.private` (risky) and `mirror.in` (risky) too. Since 1.1.
   */
  "history.get": { args: HistoryGetArgs; value: ThingRead };
  /**
   * Tells how two documents, files, versions or texts differ, line by line. Documents, files of a
   * place, versions of them, what is proposed or loose words, in any mix. A version needs what
   * history.get needs for it, and no more. What a document or a file says now needs what reading it
   * needs, and no history.read; something proposed, that the plugin proposed it itself or
   * reviews.read. All but loose words are compared with their passwords and keys covered, so a
   * password or key that changed is not told. No permission. Part of it needs `history.read`
   * (risky) and `docs.read` (minimal) and `docs.private` (risky) and `files.read` (risky) and
   * `mirror.in` (risky) and `reviews.propose` (minimal) and `reviews.read` (medium) too. Since 1.1.
   */
  "history.compare": { args: HistoryCompareArgs; value: Compared };
  /**
   * Proposes to go back to a version of a document or of a file of a place. For a document,
   * history.restore is enough. Of a document of a type kept apart, docs.private for that type is
   * asked for too. Tisty shows the person how they differ, and they decide. What it says now is
   * kept as one more version. The print of what it says after comes only to who may read it, and
   * going back to what it says already is missing for who may not, unless it kept that version and
   * has history.read. A file is written, so it has to be of a place chosen for good to write in it,
   * with mirror.out, or with mirror.obeyed or mirror.runnable when another program obeys it or runs
   * it. Permission `history.restore` (medium). Part of it needs `history.read` (risky) and
   * `docs.private` (risky) and `mirror.in` (risky) and `mirror.out` (critical) and `mirror.obeyed`
   * (critical) and `mirror.runnable` (critical) too. Since 1.1.
   */
  "history.restore": { args: HistoryRestoreArgs; value: Settled };
  /**
   * Asks for something Tisty holds, and hears of it each time it changes. Any call marked
   * x-tisty-watch: one that reads what Tisty already knows, with the permission of that call.
   * live.changed brings it the first time and on each change, every page in one, and says nothing
   * when it is as it was. Of what only grows, a change may bring only what is new or changed, as
   * kind more, for the page to join to what it has. docs.draw always draws what the document says
   * now, whatever the print. It ends when the page closes, and a page watches up to 16 things.
   * Neither the network nor a program can be watched. No permission. Since 1.1.
   */
  "live.watch": { args: LiveWatchArgs; value: Watching };
  /** Stops watching. One that is over already is no error. No permission. Since 1.1. */
  "live.drop": { args: LiveDropArgs; value: null };
  /**
   * Keeps things of Tisty and files outside it in step, in one way or both. Tisty watches both
   * sides, puts them together and asks the person only for what clashes. All the mirrors are kept,
   * or none, after one question that says both sides, the way and how many files. Outwards, only
   * what the person wrote goes by itself: the rest waits for their yes, unless they loosened it for
   * that mirror. Of a piece only its own words change: what was there and is not the mirror's is
   * never written over, and once the piece goes all the rest stays. A document left with no words
   * empties no file, and a file left with none empties no document. When a field or the title
   * changes, the document goes to its new file and the old one is taken away, with a copy kept.
   * Inwards it needs mirror.in, outwards mirror.out, mirror.obeyed too for texts another program
   * reads and obeys, and mirror.runnable for what it runs and its settings. Tisty tells those by
   * where each file ends up, every time it writes. It cannot know them all, so the question always
   * shows the files. Permission `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed`
   * (critical) or `mirror.runnable` (critical). Part of it needs `docs.read` (minimal) and
   * `files.read` (risky) too. Since 1.1.
   */
  "mirror.set": { args: MirrorSetArgs; value: MirrorsSet };
  /**
   * Lists what the plugin's mirrors keep in step, and how each thing stands. Each comes with the
   * worst of its files, why, and what can be done, in the person's language. How a file stands,
   * when it changed and what was left behind are told only where the plugin has mirror.in or
   * files.read. A mirror with nothing to keep is told too, on its own. One with no yes of the
   * person on this computer, as one set on another, names the places that wait for it, and
   * mirror.set asks for it again. When two documents go to one file, neither is written. Permission
   * `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed` (critical) or
   * `mirror.runnable` (critical). Part of it needs `docs.read` (minimal) and `files.read` (risky)
   * too. Since 1.1.
   */
  "mirror.list": { args: MirrorListArgs; value: ListOfMirrorCard };
  /**
   * Looks at the mirrors and brings them up to date now. Tisty already does it by itself soon after
   * something changes, and this does what it would do and nothing else: what is paused stays
   * paused, and what waits for the person goes on waiting and is told so. It is told of the
   * plugin's own mirrors, or of the one and the thing it names. One round at a time, and one every
   * two seconds. Permission `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed`
   * (critical) or `mirror.runnable` (critical). Part of it needs `docs.read` (minimal) too. Since
   * 1.1.
   */
  "mirror.run": { args: MirrorRunArgs; value: MirrorRan };
  /**
   * Pauses the plugin's mirrors on this computer, or goes on with them. A whole mirror, one thing
   * of it, one of its places, or that thing there. To go on takes back the pause of that very thing
   * and no other: one of a part of it stays. What the person paused only they let go on, and then
   * it answers waiting. The person sees it in Settings, and may do the same there. Permission
   * `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed` (critical) or
   * `mirror.runnable` (critical). Since 1.1.
   */
  "mirror.pause": { args: MirrorPauseArgs; value: Settled };
  /**
   * Undoes a mirror, takes some things out of it, or takes away the files of those or of one place,
   * only if the person agrees. What it kept in Tisty stays, and so does a file somebody changed
   * since Tisty wrote it. With of or place, the mirror goes on for all the rest. With remove,
   * mirror.pause brings back what was let go. Without it, only the person does, in Settings: until
   * then mirror.list shows it as paused by them, and a file that differs from its document by then
   * clashes and is not written over. Several things are one question and go all or none: one that
   * is missing, or that has a file that cannot go, refuses them all before the person is asked. A
   * plugin that may not read those files is not told so: the person sees it, and it answers
   * declined. Of anything else, the question says which files stay and why, and the answer does
   * not. Permission `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed` (critical) or
   * `mirror.runnable` (critical). Since 1.1.
   */
  "mirror.drop": { args: MirrorDropArgs; value: Settled };
  /**
   * Takes out of a file a line or an item of a list the person wrote, and keeps it to give it back.
   * The person is always asked first, over the exact change. Nothing else in the file changes, its
   * comments included. The piece is kept on this computer alone, where no plugin reads it, and the
   * person can give it back in Settings even without the plugin. It needs mirror.runnable for a
   * file another program runs and for its settings, or mirror.obeyed for a text it obeys. What a
   * mirror of Tisty put there is taken away with mirror.drop. Permission `mirror.obeyed` (critical)
   * or `mirror.runnable` (critical). Since 1.1.
   */
  "files.setAside": { args: FilesSetAsideArgs; value: FileSetAside };
  /**
   * Gives back to its file a piece that files.setAside took out. The person is always asked first,
   * over the exact change. When nothing else wrote in the file, it is left byte by byte as it was.
   * When its place changed, they see where the piece would go now. When the file says it again
   * already, nobody is asked, nothing is written, and it is set aside no more. It needs the
   * permission setting it aside needed. Permission `mirror.obeyed` (critical) or `mirror.runnable`
   * (critical). Since 1.1.
   */
  "files.putBack": { args: FilesPutBackArgs; value: Settled };
  /**
   * Stops keeping a piece that files.setAside took out, without giving it back to its file. The
   * person is always asked first, over the whole piece with its passwords and keys covered, because
   * after a yes Tisty cannot put it back. The file is neither read nor written, so it works when
   * the file or its place is gone. A piece its file says again needs no question: files.putBack
   * lets it go. It needs the permission setting it aside needed. Permission `mirror.obeyed`
   * (critical) or `mirror.runnable` (critical). Since 1.1.
   */
  "files.forgetAside": { args: FilesForgetAsideArgs; value: Settled };
  /**
   * Lists the pieces the plugin set aside on this computer that are not back yet. Only its own, the
   * oldest first, in pages. What each one says comes only with files.read and in a place the person
   * lets the plugin read. Permission `mirror.obeyed` (critical) or `mirror.runnable` (critical).
   * Part of it needs `files.read` (risky) too. Since 1.1.
   */
  "files.listAside": { args: FilesListAsideArgs; value: ListOfAsideCard };
  /**
   * Asks the person for an address the plugin may connect to. They write it, or take the one
   * proposed, and see it whole. Out on the internet it is https and needs network.site. This
   * computer or their own network needs network.local, and may be http. Where it leads is looked at
   * again each time something is sent. One already given is not asked again, unless the plugin has
   * talked with an agent. Tisty's own is never given. Permission `network.site` (risky) or
   * `network.local` (risky). Since 1.1.
   */
  "network.askSite": { args: NetworkAskSiteArgs; value: SiteGiven };
  /**
   * Lets the person sign in to an account of a service. Tisty opens their browser and keeps the
   * key. The plugin never sees it, nor the password: it names the account in network.fetch, which
   * needs no other permission for it. The key goes only to the hosts the manifest gives for that
   * account, and the person sees them all. When a new version adds one, they sign in again before
   * it goes there. Tisty renews the key while the service lets it. The plugin can do with the
   * account all that the service lets that key do. Permission `network.signIn` (risky). Since 1.1.
   */
  "network.signIn": { args: NetworkSignInArgs; value: SignedIn };
  /**
   * Proposes a change to a document, or a new one, without writing it. It waits until the person
   * takes it or leaves it, on the computer where it was proposed. It answers done, and nothing
   * waits, when the document says so already. Without docs.read it always answers waiting, so it
   * tells nothing of the document, and one that cannot be taken the person can only leave.
   * Permission `reviews.propose` (minimal). Part of it needs `docs.read` (minimal) too. Since 1.1.
   */
  "reviews.propose": { args: ReviewsProposeArgs; value: Settled };
  /**
   * Lists what waits for the person to decide. The newest first. With reviews.read, of all that the
   * plugin may read; with reviews.propose alone, only what it proposed itself. What is out of its
   * reach is neither told nor counted. The clashes in the plugin's own mirrors come too. Where it
   * lacks docs.read those of a document are not listed, nor is any where it lacks both mirror.in
   * and files.read for the file: mirror.list then says that how it stands is unknown, and what the
   * plugin lacks. Permission `reviews.propose` (minimal) or `reviews.read` (medium). Part of it
   * needs `docs.read` (minimal) and `history.read` (risky) and `mirror.in` (risky) and `mirror.out`
   * (critical) and `files.read` (risky) too. Since 1.1.
   */
  "reviews.list": { args: ReviewsListArgs; value: ListOfReviewCard };
  /**
   * Opens the window where the person decides. It may mark an answer to begin with, and the person
   * decides. With reviews.propose alone it opens only what the plugin proposed itself. It never
   * tells what they chose, but for a new document it may read: reviews.list no longer brings it
   * once they have, and reviews.outcome tells how one of its own ended. Permission
   * `reviews.propose` (minimal) or `reviews.read` (medium) or `mirror.in` (risky) or `mirror.out`
   * (critical). Part of it needs `docs.read` (minimal) too. Since 1.1.
   */
  "reviews.open": { args: ReviewsOpenArgs; value: ReviewOpened };
  /**
   * Tells how something the plugin itself proposed ended. It answers waiting until the person
   * decides, then done or declined, with the new document if they took one the plugin may read, and
   * nothing of what they saw or wrote. It answers only of what the plugin itself proposed. It can
   * be asked for 90 days after they decide. Permission `reviews.propose` (minimal). Since 1.1.
   */
  "reviews.outcome": { args: ReviewsOutcomeArgs; value: ReviewOutcome };
  /**
   * Takes back something the plugin itself proposed.  Permission `reviews.propose` (minimal). Since
   * 1.1.
   */
  "reviews.drop": { args: ReviewsDropArgs; value: Settled };
  /**
   * Asks the person to approve scripts once, so another program can run them from then on. They
   * read each one whole, with where it works and what it answers. If any of that changes they are
   * asked again, and the approved one goes on running meanwhile. What was approved already is not
   * asked again. Any program of the computer may use the lines it gives. They go on working while
   * the plugin is off, unless the person stops them too. Without the permission, or once the plugin
   * is removed, a line does nothing and ends well. Permission `processes.keep` (critical). Part of
   * it needs `platform.wsl` (critical) and `files.pick` (medium) and `files.read` (risky) too.
   * Since 1.1.
   */
  "processes.keep": { args: ProcessesKeepArgs; value: ScriptsKept };
  /**
   * Lists the scripts of the plugin the person approved, and whether each would run now. Nothing is
   * started to tell it. A script the person took back is not here any more. Permission
   * `processes.keep` (critical). Since 1.1.
   */
  "processes.list": { args: ProcessesListArgs; value: ListOfScriptCard };
  /**
   * Takes back the approval of a script of the plugin. From then on its lines do nothing and end
   * well, and one that is running is stopped. To use it again the person has to approve it again.
   * Permission `processes.keep` (critical). Since 1.1.
   */
  "processes.drop": { args: ProcessesDropArgs; value: Settled };
  /**
   * Reads what the plugin keeps, with what each hangs from. One name on every task it was kept for,
   * or all there is, in pages. What hangs from something the plugin may not read, or that is in the
   * trash, is left out as if it were not there. Permission `store.own` (minimal) or `store.synced`
   * (minimal). Since 1.1.
   */
  "store.getAll": { args: StoreGetAllArgs; value: ListOfStoreCard };
  /**
   * Changes a task: its title, list, days, priority, reminders, tags and steps. What is left out
   * stays. The person is told, with a way to undo it, unless they did it with a click right before.
   * Permission `tasks.change` (medium). Part of it needs `notices.show` (medium) too. Since 1.1.
   */
  "tasks.update": { args: TasksUpdateArgs; value: Settled };
  /**
   * Closes a task as done, or opens it again. One that repeats goes on to its next day, and that
   * one comes back too. The person is told, with a way to undo it, unless they did it with a click
   * right before. Permission `tasks.close` (medium). Since 1.1.
   */
  "tasks.close": { args: TasksCloseArgs; value: Settled };
  /**
   * Draws a Markdown text the plugin already has, with no document behind it. The same HTML
   * docs.draw gives, to be seen with words.css of the sdk: its formulas as MathML, its code in
   * color and its diagrams drawn, in the light or dark Tisty wears now. What the text names is
   * never opened, whether it is there or not: a document, a task, a file, a picture or a sound is a
   * link with the words written in the text, a widget is its code, and nothing is asked of the
   * internet. Put it on the page as it comes. A text said little by little is drawn whole again
   * each time. htmlCharacters counts the characters of the HTML before its diagrams are drawn, so
   * what arrives may be longer. No permission. Since 1.1.
   */
  "texts.draw": { args: TextsDrawArgs; value: TextDrawn };
  /**
   * Opens one link of a text texts.draw drew, by its number. Once for a click or a key in the frame
   * that asks, within a second. An address of the internet or of mail is shown whole to the person
   * first, each time, and they say whether it opens. A document, a task or a file opens only when
   * the plugin already reaches it, and the answer is the same when it does not. Permission
   * `ui.open` (minimal). Since 1.1.
   */
  "texts.openLink": { args: TextsOpenLinkArgs; value: Opened };
}

export interface PluginMethods {
  /**
   * Tells the block's page what the person is writing in it, so it draws along. It comes while the
   * words are written in place, and once more with the saved ones when they are left as they were.
   * Permission `ui.blocks` (minimal). Since 1.0.
   */
  "block.changed": { args: BlockChangedArgs; value: null };
  /**
   * Tells the block's window what the person decided on its proposal.  Permission `ui.blocks`
   * (minimal). Since 1.0.
   */
  "block.decided": { args: BlockDecidedArgs; value: null };
  /**
   * Asks the block's picture page for one block as an SVG, for paper, Word, the web, Folio and the
   * document itself. Answered late or in another way, the block leaves as its code. A page that
   * says it cannot draw one is still asked for the next. In the document the picture stands for the
   * block, whose own page opens as the person reaches it and may close once they leave it unused.
   * Permission `ui.blocks` (minimal). Since 1.0.
   */
  "block.draw": { args: BlockDrawArgs; value: Drawing };
  /**
   * Tells the plugin that something changed, here or on another computer. It says how things ended,
   * not each step, and it opens the page out of sight to say it, save to a plugin with views and no
   * commands, trees, awake or sharing of its own, which hears only in the ones open. Read once when
   * a page opens. Of a kind it may not read it hears nothing, and of documents and folders only
   * when one it may read changed. While the page has not answered one, the next ones of its kind
   * are told together. Permission `events.hear` (minimal). Since 1.0.
   */
  "events.changed": { args: EventsChangedArgs; value: null };
  /**
   * Hands the plugin what the person wrote in one of its modes of the quick capture. To answer is
   * to say the words are kept, so answer once they are written. With an error or no answer they
   * stay in the capture and the person may send them again: the same words can come twice, and are
   * never lost. A plugin with no commands has its page opened when the person chooses the mode and
   * closed a minute after its last answer: what is not written by then is lost. Permission
   * `ui.capture` (risky). Since 1.0.
   */
  "capture.keep": { args: CaptureKeepArgs; value: null };
  /**
   * Tells the card over a document of the AGENTS folder to look at it again. It comes when any of
   * these changes, and with the same ones when the words or the files of the document did. The
   * first ones come in the hello of the page, as card. Another document is another page. Permission
   * `ui.cards` (minimal). Since 1.0.
   */
  "card.changed": { args: CardChangedArgs; value: null };
  /**
   * Tells the page of a folder that something it shows may be another now. It comes when the folder
   * is made or goes, when what waits for the person changes, such as a draft, when an assistant is
   * paused or resumed, after each round, when the window gets the focus back, and when the plugin
   * asks for something to open while the page is there. The page reads again what it shows. The
   * page with no window of a plugin with a tree of the folders the person gives it gets it too,
   * with null in both, when one is given to it or taken from it: docs.listFolders says which it
   * shows now. Permission `ui.trees` (minimal). Since 1.0.
   */
  "folder.changed": { args: FolderChangedArgs; value: null };
  /**
   * Runs one of the plugin's commands, which the person chose. Answer when it is done, with null
   * unless it opened a menu. If it fails, Tisty tells the person that the plugin did not do it.
   * When it failed because Tisty refused one of its calls meanwhile, answer with the code and the
   * message of that refusal, and Tisty tells them why in its own words; it shows no words of the
   * plugin. Until then the plugin may open and ask what a click of the person lets it. Permission
   * `ui.commands` (minimal). Since 1.0.
   */
  "command.run": { args: CommandRunArgs; value: CommandDone | null };
  /**
   * Tells the plugin that Tisty changed its colors or its language. The first ones come in the
   * hello a page starts with, in the same shape. No permission. Since 1.0.
   */
  "look.changed": { args: LookChangedArgs; value: null };
  /**
   * Tells the plugin that what the system lets through may have changed. Look again with
   * permissions.check at what it was told it lacked. It comes too when the person lets AI
   * assistants in Tisty or shuts them out, to a plugin that may know it. No permission. Since 1.0.
   */
  "permissions.changed": { args: PermissionsChangedArgs; value: null };
  /**
   * Asks the plugin whether it still answers. Any answer will do. A page that gives none stops, and
   * Tisty tells the person. No permission. Since 1.0.
   */
  ping: { args: PingArgs; value: null };
  /**
   * Tells the plugin that the person changed one of its settings. In whichever window they did.
   * Read them again with settings.get. Permission `settings.own` (minimal). Since 1.0.
   */
  "settings.changed": { args: SettingsChangedArgs; value: null };
  /**
   * Asks the plugin whether a share is still there. It changes nothing. Permission `share.provider`
   * (risky). Since 1.0.
   */
  "share.check": { args: ShareCheckArgs; value: ShareStanding };
  /**
   * Asks the plugin to share a document the person sends through it. It comes once the person picks
   * the plugin in the Share dialog and reads what leaves. Sent again, it brings the share it takes
   * the place of. Permission `share.provider` (risky). Part of it needs `network.fetch` (risky)
   * too. Since 1.0.
   */
  "share.create": { args: ShareCreateArgs; value: ShareMade };
  /**
   * Asks the plugin to stop a share, so its link opens nothing. It is asked even of a plugin that
   * lost its hosts, and then network.fetch answers denied. Answer only once the service stopped it,
   * since Tisty forgets the share: refuse it as busy when you could not. A share the service no
   * longer holds is stopped already: answer as done. Permission `share.provider` (risky). Part of
   * it needs `network.fetch` (risky) too. Since 1.0.
   */
  "share.delete": { args: ShareDeleteArgs; value: null };
  /**
   * Asks the plugin to make a share last longer. The document is not sent again. Permission
   * `share.provider` (risky). Part of it needs `network.fetch` (risky) too. Since 1.0.
   */
  "share.renew": { args: ShareRenewArgs; value: ShareRenewed };
  /**
   * Tells a sheet to look at its document again. It comes when any of these changes, and with the
   * same ones when the document says something else: read it then with docs.get. The first ones
   * come in the hello of the page, as sheet. Permission `ui.sheets` (medium) or `ui.sheets-others`
   * (risky). Since 1.0.
   */
  "sheet.changed": { args: SheetChangedArgs; value: null };
  /**
   * Tells the plugin that a time it asked for has come. With no page open, Tisty opens the one out
   * of sight. What passed while Tisty was closed comes when it opens. One that no page could hear
   * is told again within minutes. Permission `clock.own` (minimal). Since 1.1.
   */
  "clock.rang": { args: ClockRangArgs; value: null };
  /**
   * Brings what the plugin watches, the first time and each time it changes. While the page has not
   * answered one, the next ones are told together, and nothing is missed for being slow. When the
   * page answers one with an error, however late, all of it is told again, whole: after one second,
   * then two, then four, and after that only when something changes. The watch ends when what there
   * is to tell does not fit in one message. No permission. Since 1.1.
   */
  "live.changed": { args: LiveChangedArgs; value: null };
  /**
   * Turns a piece of a file into Markdown, or back. Only of a mirror that says shaped, for a format
   * Tisty does not know. The plugin keeps nothing between two pieces: Tisty cuts, joins and keeps.
   * Permission `mirror.in` (risky) or `mirror.out` (critical) or `mirror.obeyed` (critical) or
   * `mirror.runnable` (critical). Since 1.1.
   */
  "mirror.shape": { args: MirrorShapeArgs; value: Shaped };
  /**
   * Tells the plugin that something may have changed in a folder the person gave it. It never says
   * what: read the place again. files.hear is not enough: it is for folders given for good to be
   * read, so without files.read too nothing is ever told. With no page open, Tisty opens the one
   * out of sight. Many changes come as one, seconds after the last, and a folder that never rests
   * is told minutes apart. It comes once as well each time Tisty starts to listen, since it may
   * have changed before. On a network, on another disk or in a Linux distribution it may take half
   * a minute or more, and one that is not running is left alone. A file where a program keeps
   * passwords or keys is never told of. On Windows the folders above one it listens to cannot be
   * renamed meanwhile. Permission `files.hear` (minimal) and `files.read` (risky). Since 1.1.
   */
  "places.changed": { args: PlacesChangedArgs; value: null };
  /**
   * Tells a view that stands beside what the person has open that they went to another. Only to a
   * view opened with beside, whose hello brings the first one. It comes once for each change the
   * plugin may know of, so going between two things it may not read tells nothing. Knowing which
   * one it is gives no permission to read it. Permission `ui.views` (minimal). Since 1.1.
   */
  "view.changed": { args: ViewChangedArgs; value: null };
}

/** How a plugin calls Tisty: what something newer takes the place of is marked, and keeps working in every Tisty 1. */
export interface TistyCall {
  /** @deprecated Since 1.1: use docs.create, with the header of the skill in its text. */
  (method: "agents.createSkill", args: AgentsCreateSkillArgs): Promise<AgentMade>;
  /** @deprecated Since 1.1: use drafts.hold, with whenClosed as ask, and drafts.drop. */
  (method: "block.hold", args: BlockHoldArgs): Promise<null>;
  /** @deprecated Since 1.1: use places.ask. */
  (method: "linked.ask", args: LinkedAskArgs): Promise<LinkedApproved>;
  /**
   * @deprecated Since 1.1: use files.read, and secrets.pass for the passwords and keys it covers.
   */
  (method: "linked.get", args: LinkedGetArgs): Promise<LinkedText>;
  /** @deprecated Since 1.1: use mirror.set to write, and mirror.drop with remove to take away. */
  (method: "linked.propose", args: LinkedProposeArgs): Promise<LinkedChanged>;
  /** @deprecated Since 1.1: use drafts.hold and drafts.drop. */
  (method: "sheet.hold", args: SheetHoldArgs): Promise<null>;
  <M extends keyof TistyMethods>(
    method: M,
    args: TistyMethods[M]["args"],
  ): Promise<TistyMethods[M]["value"]>;
}

// What a plugin adds to the window, as its manifest declares it and Tisty checked it.
// Where an option goes: the menu of a document, a task, a folder or a list, or that of the plugin's own entry in the
// sidebar. It goes last there, under the plugin's name, and only where the plugin may read what the menu opened on.
// "block" is the header of the window of its blocks, which Tisty draws: up to three buttons, the last one the main one.
export type BarPlace = "doc" | "task" | "folder" | "list" | "view" | "block";

// What must hold for an option to show; Tisty judges it and the plugin is not asked. `kinds` are "doc", "diary", "ideas"
// or the plugin's own, and with `locked` goes only on a document. `archived` goes on a document, a folder or a list.
// A locked or archived document is read only with docs.locked, and a private one, as the diary is at first, only with
// docs.private: without it, an option for them never shows.
// `agents` goes only on a folder: "root" for AGENTS itself, "assistant" for the folder of one in this computer and those in
// it. `syncs` goes only beside it and says whether AGENTS, or that assistant, is kept in sync now; an assistant has one
// only while AGENTS syncs. Before the person brings anything to AGENTS, no option for its root shows.
export interface BarWhen {
  readonly kinds?: readonly string[];
  readonly locked?: boolean;
  readonly archived?: boolean;
  readonly agents?: "root" | "assistant";
  readonly syncs?: boolean;
  // Only on a document: what it has to be.
  readonly filter?: Omit<Filter, "folder" | "parent" | "head">;
  // Only on a document or a folder. "chosen": that it is in a folder the person has the plugin show. "root", only on a
  // folder: that it is in no other.
  readonly folder?: "chosen" | "root";
  // Only on a document or a folder, for a plugin that asks for mirror.out or mirror.in: "kept" when some of what it keeps
  // in step there is not paused, and "paused" when all of it is.
  readonly mirror?: "kept" | "paused";
}

export interface PluginCommand {
  readonly id: string;
  readonly title: string;
}

// Who draws the header of a view: Tisty, with its title and the name of the plugin, or its own page. With "own" Tisty
// keeps only the strip on top that moves the window, 44 px high, and says at its right end which plugin shows the view,
// unless it is one of Tisty's own.
export type ViewHeader = "tisty" | "own";

// What stands over a view while it opens. "tisty" is what any view has: Tisty's own wait, seen only past 300 ms and until
// the page has read what it asked for. With "own" the page paints its own from the start. With "until-asked" Tisty covers
// the view from the start until its page has asked for all of `ahead`, so it paints itself first and then asks.
export type ViewOpening = "tisty" | "own" | "until-asked";

// The reads a view may have made ahead: none needs an id the manifest cannot know.
export type AheadMethod =
  | "tasks.list"
  | "tasks.listLists"
  | "docs.list"
  | "docs.listFolders"
  | "links.getNetwork"
  | "store.get"
  | "store.list"
  | "settings.get"
  | "sync.check"
  | "agents.check"
  | "agents.list"
  | "agents.getWaiting"
  | "agents.getMeters";

// A read Tisty makes while the page still loads. The page asks for it as for any other, with the same arguments, and gets
// that answer. It is made only while the person allows its permission, and let go when the page has not asked within 10 s.
export interface PluginAhead {
  readonly method: AheadMethod;
  // Left out when it takes none. Tisty adds `near` to `links.getNetwork` when it told the page one.
  readonly args?: Readonly<Record<string, unknown>>;
}

export interface PluginView {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly entry: string;
  // Left out, "tisty".
  readonly header?: ViewHeader;
  // Up to three, each method once.
  readonly ahead?: readonly PluginAhead[];
  // Left out, "tisty". "until-asked" needs `ahead`.
  readonly opening?: ViewOpening;
}

export interface PluginBarItem {
  readonly id: string;
  // In "block", `{document}` stands for the name of the document: Tisty writes it, and the plugin is never told. The
  // button that names it is the one that saves, and Ctrl+S or ⌘S runs it while the keys are out of the page.
  // In "folder", `{name}` stands for the name of the folder, or of the assistant with "assistant" in `when.agents`. Tisty
  // writes it, and the plugin is never told.
  readonly title: string;
  readonly where: BarPlace;
  // One of `commands`, told to the main page. In "block" it is not declared there: only the page of that window is told.
  // Left out, only in "block", the title is no button but words under the name of the window, shown while they are active.
  readonly command?: string;
  // Only in "block": the button opens a menu, drawn by the page of the window at its top edge, `left` pixels in. The page
  // answers the command when the menu closes, with `{ back: true }` for the keys to go back to the button.
  // It hears the keys on its whole window: on a Mac a page cannot give a row the focus before the person touches it.
  readonly menu?: boolean;
  // One of the icons a view takes; without it, a puzzle piece.
  readonly icon?: string;
  readonly when?: BarWhen;
  // Why it cannot be chosen, said while the plugin has it disabled with `ui.setItems`.
  readonly reason?: string;
}

export interface PluginBlock {
  // The fence it goes in: the plugin's id, a colon and a name. Tisty's own `mermaid` goes to one Tisty reviewed.
  readonly language: string;
  readonly title: string;
  readonly entry: string;
  // A page of its own where the block is worked on at length and written back to its fence.
  readonly window?: string;
  readonly picture?: string;
  readonly starter?: string;
}

export interface PluginChoice {
  readonly id: string;
  readonly title: string;
}

// The person's choices, drawn by Tisty in Settings, Plugins under settings.own; a folder or a list is one of
// Tisty's, by its id, and only a list the plugin reads or writes tasks in. A secret is kept by the system and never told to
// the plugin, which names it in `network.fetch` for Tisty to send in a header, and only to `host`, one of its approved hosts.
export type PluginSetting = {
  readonly id: string;
  readonly title: string;
  readonly hint?: string;
} & (
  | { readonly kind: "toggle"; readonly default: boolean }
  | { readonly kind: "choice"; readonly options: readonly PluginChoice[]; readonly default: string }
  | { readonly kind: "text"; readonly default: string }
  | {
      readonly kind: "number";
      readonly min: number;
      readonly max: number;
      readonly step: number;
      readonly default: number;
    }
  | { readonly kind: "folder" }
  | { readonly kind: "list" }
  | { readonly kind: "secret"; readonly host: string }
);

// A mode of the quick capture, beside Tisty's own, under ui.capture. The window, its keys and the field are Tisty's:
// the plugin hears nothing until the person keeps the words, and then only those kept in its own mode, sent to its main
// page as a `capture.keep` call. `to` tells the person where they go. `most` holds them to that many characters.
// With `shortcut`, Settings lets the person pick the keys that open the capture in this mode; until then it has none.
export interface PluginCapture {
  readonly id: string;
  readonly title: string;
  readonly icon: string;
  readonly hint: string;
  readonly to: string;
  readonly most?: number;
  readonly shortcut?: boolean;
}

// What a plugin may take out of the menu of a document it draws. What keeps the words with the person never goes: copy,
// export, lock, archive, delete, the earlier versions, and seeing it as any other document.
export type PluginDocOption = "new-page" | "move" | "duplicate" | "languages" | "width";

// What stands around a document while the plugin draws it. All of it comes back when the plugin fails, is turned off or
// removed, or the person asks to see the document as Markdown.
export interface PluginAround {
  // The panel at the right of the document. Hidden when left out.
  readonly panel?: "shown" | "hidden";
  // Each option once.
  readonly hides?: readonly PluginDocOption[];
}

// The page that shows the documents of a type: one the plugin declares, under ui.sheets, or one it does not, under the
// risky ui.sheets-others. Each kind is asked for by a permission of its own. The page draws
// the whole document. Tisty always draws who shows it and a way out to the document as any other,
// and opens it so when the plugin may not read it, or write it where the type is not its own.
// `row` gives the type an entry of its own in the sidebar and in the palette, drawn by Tisty while yours is the plugin
// that shows it: pressing it opens the document of that type, made if there is none yet, or today's page of the diary.
// The others of the type go under it, and its number changes with `ui.setItems`.
// `menu` names up to 3 of the plugin's commands for that entry.
export interface PluginSheet extends PluginAround {
  readonly kind: string;
  readonly entry: string;
  readonly row?: PluginRow;
  readonly menu?: readonly string[];
}

export interface PluginRow {
  readonly title: string;
  // One of the icons a view takes.
  readonly icon: string;
}

export interface PluginStart {
  readonly id: string;
  readonly title: string;
  readonly source: string;
}

export interface PluginFolder {
  readonly title: string;
  readonly icon?: string;
  readonly hue?: string;
}

// What a plugin may take out of the menus of a folder it keeps. Hiding, archiving and deleting it never go.
export type PluginFolderOption = "new-doc" | "new-folder" | "import" | "rename" | "move" | "pack";

export interface PluginCreate {
  readonly id: string;
  readonly title: string;
  // Left out, each of its starts is the text of a whole document, under ui.commands.
  readonly language?: string;
  // The icon and the hue are Tisty's own; the contract lists them as folderIcons and folderHues.
  readonly folder?: PluginFolder;
  readonly starts: readonly PluginStart[];
}

// The rows of a folder of Tisty's own in the sidebar, under ui.trees. Tisty draws them as its own; the plugin says which go
// with `tree.show`, naming what is declared here, so every word that may appear there comes with the package. In a note,
// `{name}` stands for the name of an agent or a skill, said with the row. An action runs one of the plugin's commands,
// from the + of a section or from a row of its own, which asks for ui.commands too. They are drawn while
// yours is the plugin the person chose to show the folder.
export interface PluginTree {
  readonly id: string;
  // With "chosen", each folder the person has the plugin show.
  readonly root: "agents" | "chosen";
  // The name, the icon and the hue of the folder, in place of Tisty's own. The contract lists them as folderIcons and
  // folderHues, and what is left out stays as Tisty has it. The hue shows while the folder syncs.
  readonly folder?: PluginFolder;
  // The page that opens with the folder, over the whole view. Tisty keeps the strip on top that moves the window, 44 px
  // high, and says there which plugin shows it, unless it is one of its own. Without it, or when it fails, the folder
  // opens as any other. The row of the folder shows before the folder is made, and opens the page too.
  readonly page?: string;
  // What `ui.open` with `page` may ask it to open at, told in `folder.changed`. Up to ten names of your own.
  readonly opens?: readonly string[];
  // What goes from the menus of the folder and of those in it. Each option once.
  readonly hides?: readonly PluginFolderOption[];
  readonly sections?: readonly PluginTreeSection[];
  readonly states?: readonly PluginTreeState[];
  readonly notes?: readonly PluginChoice[];
  readonly actions?: readonly PluginTreeAction[];
}

export interface PluginTreeSection extends PluginChoice {
  // One of the icons a view takes, before its title; without it, the title alone.
  readonly icon?: string;
}

// The dot of a document: green, hollow amber, amber, red or hollow gray.
export type PluginTone = "ok" | "warns" | "waits" | "failed" | "off";

export interface PluginTreeState extends PluginChoice {
  readonly tone: PluginTone;
}

export interface PluginTreeAction extends PluginChoice {
  readonly command: string;
}

// The reads a card may have made ahead, of the document it is of.
export type CardAheadMethod =
  | "docs.get"
  | "links.getCard"
  | "agents.get"
  | "agents.getChanges"
  | "mirror.list"
  | "reviews.list";

// As `PluginAhead`, but its arguments are never said: Tisty gives the document, as `{ id }`, or as `{ of: { doc: id } }`
// in "mirror.list" and "reviews.list". The page gets that answer when it asks with the same and nothing else. Let go
// after 1 s.
export interface PluginCardAhead {
  readonly method: CardAheadMethod;
}

// A card over the text of each document in a folder Tisty itself knows, under ui.cards, for a plugin that reads that folder.
// Tisty always draws above it what the document is, whose and how it stands, and under the text its own buttons. The rest is the card of the one plugin the person chose to show the folder, under its name.
export interface PluginCard extends PluginAround {
  readonly id: string;
  readonly title: string;
  // With "chosen", over what is in each folder the person has the plugin show. With "type", over each document of `kind`:
  // of a type of the plugin's own by itself, and of any other once the person chooses it.
  readonly root: "agents" | "chosen" | "type";
  // The type it is over, with "type" alone, and then always.
  readonly kind?: string;
  readonly entry: string;
  // Up to three, each method once.
  readonly ahead?: readonly PluginCardAhead[];
  // What the card draws by itself. With "proposal", it says that a change of an assistant waits, and Tisty no longer does.
  readonly shows?: readonly "proposal"[];
  // The document opens to be read, until the card opens it for writing with `card.setEditing`. Left out, it opens for writing.
  readonly reading?: boolean;
}

export interface PluginSettingWords {
  readonly title?: string;
  readonly hint?: string;
  readonly options?: Readonly<Record<string, string>>;
}

export interface PluginCaptureWords {
  readonly title?: string;
  readonly hint?: string;
  readonly to?: string;
}

export interface PluginCreateWords {
  readonly title?: string;
  readonly folder?: string;
  readonly starts?: Readonly<Record<string, string>>;
}

export interface PluginTreeWords {
  // The name of the folder.
  readonly folder?: string;
  readonly sections?: Readonly<Record<string, string>>;
  readonly states?: Readonly<Record<string, string>>;
  readonly notes?: Readonly<Record<string, string>>;
  readonly actions?: Readonly<Record<string, string>>;
}

// What Tisty shows of a plugin in one language, from the package's `locales/<language>.json`.
export interface PluginLocale {
  readonly name?: string;
  readonly description?: string;
  // In place of the manifest's, under the same rules.
  readonly keywords?: readonly string[];
  readonly about?: string;
  // Why it asks for each permission, by its id. One asked for twice adds what narrows it, as in "events.hear event:tasks".
  readonly permissions?: Readonly<Record<string, string>>;
  readonly commands?: Readonly<Record<string, string>>;
  readonly views?: Readonly<Record<string, string>>;
  readonly bars?: Readonly<Record<string, string>>;
  // Why an option is disabled, by the id of the option.
  readonly reasons?: Readonly<Record<string, string>>;
  // Keyed by the block's language, which is how a block is named.
  readonly blocks?: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, PluginSettingWords>>;
  readonly captures?: Readonly<Record<string, PluginCaptureWords>>;
  readonly create?: Readonly<Record<string, PluginCreateWords>>;
  readonly trees?: Readonly<Record<string, PluginTreeWords>>;
  readonly cards?: Readonly<Record<string, string>>;
  // Keyed by the kind of a type of document the manifest declares. Settings shows it over the kind, never instead of it.
  readonly documents?: Readonly<Record<string, string>>;
  // The title of the row a type has in the sidebar, by its kind.
  readonly sheets?: Readonly<Record<string, string>>;
}

export interface PluginTheme {
  readonly light: Readonly<Partial<Record<ThemeToken, string>>>;
  readonly dark: Readonly<Partial<Record<ThemeToken, string>>>;
}

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** The form network.fetch gives an answer in. */
export type AnswerForm =
  /** Its words as they are, however many: a long one comes in parts. */
  | "text"
  /** Its bytes, as of an image or any other file. */
  | "bytes"
  /**
   * Its words as Markdown, also from a page of HTML, when they are up to 8 MB: a long one comes in
   * parts.
   */
  | "markdown"
  /** What a calendar of up to 8 MB holds. */
  | "events"
  /**
   * Its values, from JSON, JSONL, TOML and XML of up to 8 MB: a tag of XML comes with its
   * attributes and what is inside.
   */
  | "data";

/** A piece of a file that is set aside on this computer. */
export interface AsideCard {
  /** What files.putBack takes to give it back. */
  readonly aside: string;
  /** When it was set aside, in UTC. */
  readonly asideAt: string;
  /** When it was set aside, in the person's language. */
  readonly asideSaid: string;
  /** The file it came from. */
  readonly of: Thing;
  /** Where it was looked for. */
  readonly part: AsidePart;
  /**
   * What it says, with its passwords and keys covered, or null when the plugin may not read that
   * place.
   */
  readonly says: string | null;
}

/** Which piece of a file can be set aside. */
export type AsideKind =
  /** One line of a text. */
  | "line"
  /** One item of a list in a JSON file. */
  | "item";

/** Where the piece is looked for. */
export interface AsidePart {
  /** Where it is: the path of the list, with dots, or what the line starts with. */
  readonly at: string;
  /** Which piece. */
  readonly kind: AsideKind;
}

/** What a server answered. */
export interface Fetched {
  /** What it said, as text. */
  readonly body: Body;
  /**
   * What it said, in the form asked for, and then body is empty. Null when no form was asked for,
   * or when the answer does not come in it, passes answerBytes, or passes the 8 MB that markdown,
   * events and data take: body tells then what it said.
   */
  readonly content: FileContent | null;
  /** Of its headers, only content-type, etag, last-modified, link, location and retry-after. */
  readonly headers: Readonly<Record<string, string>>;
  /**
   * What to send back as after for the part that follows, within five minutes of the first, or null
   * when this is the last.
   */
  readonly next: string | null;
  /**
   * The status it gave. One that says something went wrong there is an answer too, not an error.
   */
  readonly status: number;
  /**
   * How many passwords or keys went covered in the files it sent. Tisty looks for none in a file
   * that is no text, so that one counts none.
   */
  readonly veiled: number;
}

/** What came of keeping a file inside Tisty. */
export interface FileAdded {
  /** How it ended. */
  readonly answer: Outcome;
  /** The Markdown that shows it in a document, or null when it was not kept. */
  readonly cite: string | null;
  /**
   * The file, to name it in the other calls. What the plugin brought it may see with files.attached
   * though nothing uses it yet.
   */
  readonly things: readonly Thing[];
}

/** One file. */
export interface FileCard {
  /** How many bytes it holds. */
  readonly bytes: number;
  /** When it last changed, in UTC, or null when nothing on this computer tells. */
  readonly changedAt: string | null;
  /** When it last changed, in the person's language, or null. */
  readonly changedSaid: string | null;
  /** Its type, as image/png. */
  readonly media: string;
  /** Its type in the person's language. */
  readonly mediaSaid: string;
  /** What it is called, with its ending. */
  readonly name: string;
  /** The file, to name it in the other calls. */
  readonly of: Thing;
  /** Its size in the person's language. */
  readonly sizeSaid: string;
}

/** What a file holds, in the form that was asked for. */
export type FileContent =
  /** Its words as they are. */
  | {
      readonly form: "text";
      /** The words. */
      readonly text: string;
      readonly bytes?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly rows?: never;
      readonly items?: never;
      readonly value?: never;
    }
  /** Its bytes. */
  | {
      /** The bytes, in base64. */
      readonly bytes: string;
      readonly form: "bytes";
      readonly text?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly rows?: never;
      readonly items?: never;
      readonly value?: never;
    }
  /** A small image of it. */
  | {
      /** The image, in base64. */
      readonly bytes: string;
      readonly form: "preview";
      /** How tall it is, in pixels. */
      readonly height: number;
      /** Its type, as image/png. */
      readonly media: string;
      /** How wide it is, in pixels: 640 at most, as its height. */
      readonly width: number;
      readonly text?: never;
      readonly rows?: never;
      readonly items?: never;
      readonly value?: never;
    }
  /** Its words as Markdown. */
  | {
      readonly form: "markdown";
      /** The Markdown. */
      readonly text: string;
      readonly bytes?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly rows?: never;
      readonly items?: never;
      readonly value?: never;
    }
  /** Its rows. */
  | {
      readonly form: "table";
      /** Each row, with the words of each cell. The first one names them when the file does. */
      readonly rows: readonly (readonly string[])[];
      readonly text?: never;
      readonly bytes?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly items?: never;
      readonly value?: never;
    }
  /** What a calendar holds. */
  | {
      readonly form: "events";
      /**
       * Each event. One that repeats comes once for each day it falls on, from a year ago to a year
       * from now, and one whose repeat Tisty does not follow comes on its first day alone.
       */
      readonly items: readonly FileEvent[];
      readonly text?: never;
      readonly bytes?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly rows?: never;
      readonly value?: never;
    }
  /** Its values. */
  | {
      readonly form: "data";
      /** The value, as JSON would write it. */
      readonly value: unknown;
      readonly text?: never;
      readonly bytes?: never;
      readonly height?: never;
      readonly media?: never;
      readonly width?: never;
      readonly rows?: never;
      readonly items?: never;
    };

/** One event of a calendar. */
export interface FileEvent {
  /** The last day it takes, or the hour it ends, told the same way, or null. */
  readonly endsAt: string | null;
  /** What the calendar calls it, the same each time it is read. */
  readonly id: string;
  /** Where it is, or null. */
  readonly location: string | null;
  /** When it starts, as 2026-12-21 for a whole day or 2026-12-21T09:30 in the person's own time. */
  readonly startsAt: string;
  /** What else it says, or null. */
  readonly text: string | null;
  /** What it is. */
  readonly title: string;
}

/**
 * The form a file is given in. Tisty turns it into that form, so no plugin has to know the format.
 */
export type FileForm =
  /** Its words as they are. */
  | "text"
  /** Its bytes. */
  | "bytes"
  /** A small image of it. An SVG has none and is refused as unfit: it is read as text. */
  | "preview"
  /** Its words as Markdown, also from a docx and from HTML. */
  | "markdown"
  /** Its rows, from CSV and the like. */
  | "table"
  /** What a calendar holds, from an ics. */
  | "events"
  /**
   * Its values, from JSON, JSONL, TOML and XML: a tag of XML comes with its attributes and what is
   * inside.
   */
  | "data";

/** A piece of a file, when the rest of it is not the mirror's. */
export interface FilePart {
  /**
   * Where it is: the path of the key or of the list, with dots, the heading, or what the line
   * starts with.
   */
  readonly at: string;
  /** Which piece. */
  readonly kind: PartKind;
}

/** A file, read. */
export interface FileRead {
  /** What it holds. */
  readonly content: FileContent;
  /** What to send back as after for the part that follows, or null when this is the last. */
  readonly next: string | null;
  /** The file. */
  readonly of: Thing;
  /** Names what it holds, whichever the form. */
  readonly print: string;
  /** Whether Tisty could not look for passwords or keys in it, because it is no text. */
  readonly unchecked: boolean;
  /** How many passwords or keys are covered in it. */
  readonly veiled: number;
}

/** What came of setting a piece aside. */
export interface FileSetAside {
  /** How it ended. */
  readonly answer: Outcome;
  /** What files.putBack takes to give it back, or null when they said no. */
  readonly aside: string | null;
}

/** How a program of Windows is given a line to run. */
export type LineFor =
  /** For cmd. */
  | "cmd"
  /** For PowerShell. */
  | "powershell"
  /** For a shell as those of Linux, as bash. */
  | "sh";

/** One page of a list that can be read to its end. */
export interface ListOfAsideCard {
  /** What this page holds. */
  readonly items: readonly AsideCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfFileCard {
  /** What this page holds. */
  readonly items: readonly FileCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfMirrorCard {
  /** What this page holds. */
  readonly items: readonly MirrorCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfPlaceCard {
  /** What this page holds. */
  readonly items: readonly PlaceCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One mirror to keep. */
export interface MirrorAsked {
  /** What it keeps in step. */
  readonly from: MirrorFrom;
  /** Which way it goes. */
  readonly way: MirrorWay;
  /**
   * In which way to ask the person every time. Left out, in none, but for what always waits, as
   * each change of a file that another program runs.
   */
  readonly asks?: MirrorAsks;
  /** How a new file is. */
  readonly born?: MirrorBorn;
  /** Where a long file may be cut. Only with shaped. */
  readonly cut?: MirrorCut;
  /**
   * Whether what the person approved on another computer waits for their yes before it first goes
   * out on this one. After that it goes on by itself, but for what says it is for one computer,
   * which waits each time.
   */
  readonly elsewhere?: boolean;
  /**
   * Whether each thing waits for the person's yes before it first goes out, on each computer. That
   * yes is for all the places of the mirror, and after it the thing goes on by itself.
   */
  readonly first?: boolean;
  /**
   * The name the plugin gives it, with letters, digits, dots, dashes or underscores. The one it
   * already keeps by that name is changed. Left out, it is a new one and Tisty names it.
   */
  readonly mirror?: string;
  /**
   * Whether a new file of that place becomes a document of the folder of Tisty it is kept with,
   * which goes both ways from then on. Left out, it does not. Only with way both, one folder of
   * Tisty in from, alone or with fields, and one place in to. A file whose document would not go
   * back to that same file waits, and one whose document the person took away is not brought again.
   */
  readonly new?: boolean;
  /**
   * Whether the plugin turns the files into Markdown and back, with mirror.shape. Left out, Tisty
   * does. One that is shaped asks in no way each time, keeps no own data, and says no born, no
   * part, no head and no takes but whole.
   */
  readonly shaped?: boolean;
  /**
   * Where, one or several. Left out, what is not a document yet comes to Tisty as one, in the
   * folder the person chooses in the same question. That takes mirror.in alone, and the plugin is
   * not told the folder. Of the rest only asks.in counts then, with shaped and cut.
   */
  readonly to?: readonly MirrorTo[];
}

/** Each way on its own. */
export interface MirrorAsks {
  /** Before anything in the files comes to Tisty. */
  readonly in: boolean;
  /** Before anything goes to the files. */
  readonly out: boolean;
}

/**
 * How a document says what its file is like, when there is none yet: words the plugin picks, among
 * the values of one of its fields. Left out, and in what it does not say, a file ends its lines
 * with \n and has no byte order mark.
 */
export interface MirrorBorn {
  /** The field. */
  readonly field: string;
  /** The word for lines that end one by one as those of the document do. */
  readonly asIs?: string;
  /** The word for a file with a byte order mark. */
  readonly bom?: string;
  /** The word for lines that end with \r\n. */
  readonly crlf?: string;
  /** The word for a file whose last line ends with nothing. */
  readonly openEnd?: string;
}

/** A script the person approved, named in a piece. */
export interface MirrorCall {
  /**
   * A text the plugin picks. Wherever the piece has a value that is this text and nothing else, the
   * file gets the line that calls the script on that computer.
   */
  readonly instead: string;
  /** The script, as processes.keep named it. Only one of the plugin's own. */
  readonly script: string;
  /** Which of its lines. Left out, the only one of a script with no names for them. */
  readonly line?: string;
  /**
   * For what the line is written in a folder of Windows. Left out, sh. In any other folder it is
   * always sh.
   */
  readonly windows?: LineFor;
}

/** One thing a mirror keeps in step, or the mirror itself while it has none. */
export interface MirrorCard {
  /** Each file it is kept in. Without docs.read, each place once. */
  readonly ends: readonly MirrorEnd[];
  /** What can be done. */
  readonly may: readonly MirrorMay[];
  /** The name of the mirror. */
  readonly mirror: string;
  /**
   * What it keeps. Null when it is only outside, when the mirror has nothing to keep yet, and when
   * it chooses by what they say and the plugin has no docs.read. Those two have no ends either, but
   * for the places that wait for the person.
   */
  readonly of: Thing | null;
  /** Each pause that holds it, or a part of it. Empty when none does. */
  readonly paused: readonly MirrorPaused[];
  /** What reviews.open takes to show it, or null when nothing waits. */
  readonly review: string | null;
  /** How it stands and why, in the person's language. */
  readonly said: string;
  /** The worst of how its files stand. */
  readonly state: MirrorState;
  /** Which way it goes. */
  readonly way: MirrorWay;
}

/** One change of a mirror. */
export interface MirrorChange {
  /** What it does to it. */
  readonly does: MirrorDoes;
  /** What in Tisty, or null when it is not there yet. */
  readonly of: Thing | null;
  /** The file. Without docs.read only its place, as the name may say what is in the document. */
  readonly to: Thing;
}

/** Where a long file may be cut, so each piece is handed over whole. */
export type MirrorCut =
  /** At the end of any line. */
  | {
      /** Always true. */
      readonly lines: boolean;
      readonly separator?: never;
    }
  /** Where some words are, alone on a line. */
  | {
      /** The words. */
      readonly separator: string;
      readonly lines?: never;
    };

/** What a mirror does to one file or one thing. */
export type MirrorDoes =
  /** Makes it. */
  | "create"
  /** Changes what it says. */
  | "change"
  /** Takes it as it is, with nothing written. */
  | "adopt"
  /** Takes it away, with a copy kept. */
  | "remove"
  /** Leaves it for the person to decide. */
  | "wait";

/** One of the files a thing is kept in. */
export interface MirrorEnd {
  /** What else holds that piece, or null. */
  readonly against: PartAgainst | null;
  /**
   * When the file last changed, in UTC. Null when there is none, or when the plugin may not know.
   */
  readonly changedAt: string | null;
  /** The piece of it, or null when it is all of it. */
  readonly part: FilePart | null;
  /**
   * The other documents that go to the same file. Empty when it goes alone, and without docs.read.
   */
  readonly rivals: readonly Thing[];
  /** How it stands and why, in the person's language. */
  readonly said: string;
  /** How it stands. */
  readonly state: MirrorState;
  /**
   * The way that is stopped while the other goes on, as the person took back what it needs: a
   * permission, or what the plugin may do in that place. Null when none is.
   */
  readonly stopped: MirrorWay | null;
  /** The file. Without docs.read only its place, as the name may say what is in the document. */
  readonly to: Thing;
}

/**
 * What a mirror keeps in step. Several things, or all that meet a filter: what meets it later joins
 * by itself, and what no longer does leaves.
 */
export type MirrorFrom =
  /** These things. */
  | {
      /**
       * Documents and own data, together if need be; or one folder of Tisty, by itself; or places
       * given as folders, with files and folders in them, to bring what is there. Own data only
       * goes out: words as they are, anything else as JSON. Any other thing is refused, and so is a
       * version or an entry of one.
       */
      readonly things: readonly Thing[];
      readonly every?: never;
    }
  /** Whatever meets a filter. */
  | {
      /** The filter. One that looks at types, at tags or at what a header says needs docs.read. */
      readonly every: Filter;
      readonly things?: never;
    };

/** What can be done with something in a mirror. */
export type MirrorMay =
  /** Bring it up to date, with mirror.run. */
  | "run"
  /** Pause it or go on, with mirror.pause. */
  | "pause"
  /** Let the person decide, with reviews.open. */
  | "review"
  /** Ask where it goes here, with places.ask. */
  | "place"
  /** Ask for the yes it lacks here, with mirror.set and the same it was set with. */
  | "set"
  /** Undo it, with mirror.drop. */
  | "drop";

/** One pause, as mirror.pause takes it to let it go on. */
export interface MirrorPaused {
  /** Who said it. */
  readonly by: PausedBy;
  /** The thing alone that stands still, or null when it is all the mirror keeps. */
  readonly of: Thing | null;
  /** The place alone where it does, or null when it is in all of them. */
  readonly place: string | null;
}

/** What a round of the mirrors did. */
export interface MirrorRan {
  /** Waiting when something is left for the person to decide. */
  readonly answer: Outcome;
  /** What changed. */
  readonly changes: readonly MirrorChange[];
  /** Whether more changed than is told. */
  readonly more: boolean;
}

/** How something stands in a mirror. */
export type MirrorState =
  /** Both sides say the same. */
  | "in-step"
  /**
   * The person or the plugin paused it, or the person put it away or said that it does not go on
   * this computer.
   */
  | "paused"
  /** Tisty has yet to bring it up to date. */
  | "to-write"
  /**
   * The plugin may not know how it stands: it lacks docs.read, or both mirror.in and files.read for
   * that file. It is told this whatever is there, also when Tisty waits for the person.
   */
  | "unknown"
  /** It waits for the person's yes. */
  | "waiting"
  /**
   * It names a script the person has not approved on this computer, or that is no longer as they
   * did. It takes processes.keep.
   */
  | "unapproved"
  /** The file changed. */
  | "changed-outside"
  /** Both sides changed. */
  | "changed-both"
  /** The file is not there, or its folder lost all it had. */
  | "missing"
  /** One side was left with no words, and Tisty does not empty the other. */
  | "blank"
  /** Another document goes to the same file, so neither is written. */
  | "shared"
  /** Its document goes to another file now, or left the mirror, and this one stayed. */
  | "behind"
  /** Its place is not here now, as a disk that is away. */
  | "no-place"
  /** The person has yet to say where its place is on this computer, or to choose it again. */
  | "unplaced"
  /** It cannot be done. */
  | "cannot";

/** What of a document goes to its file. */
export type MirrorTakes =
  /** All of it, its header too. */
  | "whole"
  /** All but its header. */
  | "body"
  /** What its only block of code holds. */
  | "code"
  /** The body for a file of Markdown, and the code for any other. */
  | "by-extension";

/** Where a mirror keeps the files. */
export interface MirrorTo {
  /** The place, as places.list names it. */
  readonly place: string;
  /**
   * The approved scripts that the piece names, for a key or an item. Each computer writes its own
   * line and only the names go to the others. Where the person has not approved one, or it is no
   * longer as they did, the piece waits as unapproved and is not written; what was there stays. One
   * the person paused or stopped is still approved: its line stays, and calling it runs nothing. It
   * needs mirror.runnable and a place given for that, whatever the file is, and each change waits
   * for the person. Left out, it names none.
   */
  readonly calls?: readonly MirrorCall[];
  /**
   * Words that open every file, above those of the document, just as they are sent: the last line
   * needs its \n. They are taken off on the way back. They may not connect a program over MCP nor
   * have one run something: nothing in a header that runs one, and no !`command`.
   */
  readonly head?: string;
  /**
   * The piece of that file, when it is not all of it. Only outwards, and with no head. Each
   * document has an item of its own in a list, and any other piece is of one alone.
   */
  readonly part?: FilePart;
  /**
   * The file in it. It may name {title}, {id}, the parts the filter took and any field, as
   * {status}/{title}.md. A part takes no /, unless it is asked for as {name...}. A thing that does
   * not say that field, or says several things in it, waits. One that connects a program to an
   * agent over MCP, by its name or by what it says, is never kept, whatever the permission. Left
   * out, each keeps its name.
   */
  readonly path?: Inside;
  /** What of each document goes to the file. Left out, all of it. */
  readonly takes?: MirrorTakes;
  /**
   * What the fields of a thing say for it to go here. Several values are any of them. Left out, all
   * go. It needs docs.read.
   */
  readonly when?: Readonly<Record<string, string | number | boolean | readonly string[]>>;
}

/** Which way a mirror goes. */
export type MirrorWay =
  /** What is in Tisty goes to the files. It needs mirror.out. */
  | "out"
  /**
   * What is in the files comes to Tisty: nothing before the person says yes to the mirror, and with
   * asks.in nothing without their yes each time. It needs mirror.in.
   */
  | "in"
  /** Each side takes what changes in the other. It needs both. */
  | "both";

/** What came of asking for some mirrors. */
export interface MirrorsSet {
  /** How it ended. Done too when it only tried. */
  readonly answer: Outcome;
  /**
   * What changed, or what would. Without docs.read each is told once in each place, as wait,
   * whatever comes of it. With try, a file no mirror keeps yet is told only to who has files.read,
   * and more says that there are others.
   */
  readonly changes: readonly MirrorChange[];
  /** The names of the mirrors, in the order they were asked for. Empty when none is kept. */
  readonly mirrors: readonly string[];
  /** Whether more changes than are told. */
  readonly more: boolean;
}

/** What else holds a piece of a file. */
export type PartAgainst =
  /** It was there, and is not the mirror's. */
  | "foreign"
  /** It is there more than once. */
  | "repeated"
  /** Another one takes its place. */
  | "covered"
  /** It would take the place of another one. */
  | "covers";

/**
 * Which piece of a file. One of another format, as TOML or YAML, answers unfit to any of them, and
 * can only be kept whole.
 */
export type PartKind =
  /** What a key holds, in a JSON file. */
  | "key"
  /** One line, in a Markdown or a plain text file. */
  | "line"
  /** What goes under a heading, in a Markdown file. */
  | "section"
  /**
   * One item of a list, in a JSON file. Tisty knows its own, and never touches those of the person.
   */
  | "item";

/** Who said that something stands still. */
export type PausedBy =
  /** The person, and only they let it go on. */
  | "person"
  /** The plugin. */
  | "plugin";

/** A place outside Tisty the person chose for the plugin. */
export interface PlaceCard {
  /** The Linux distribution it is in, or null. */
  readonly distro: string | null;
  /** Whether it is files or a folder. */
  readonly kind: PlaceKind;
  /** Whether it is for this time alone. */
  readonly once: boolean;
  /** Its name for the other calls. Never where it is. */
  readonly place: string;
  /** How it stands on this computer. */
  readonly state: PlaceState;
  /** The name the plugin suggested it by, or null when the person looked for it. */
  readonly suggested: string | null;
  /** What the person sees it called: of a file, its name with its ending. */
  readonly title: string;
  /** What the person lets the plugin do there. */
  readonly uses: readonly PlaceUse[];
}

/** Whether the person picks files or a folder. */
export type PlaceKind =
  /** Files, each by itself. */
  | "files"
  /** A folder, with all that is in it, what comes later too. */
  | "folder";

/** How a place stands on this computer. */
export type PlaceState =
  /** It is there. */
  | "ready"
  /** It was chosen, and it is not there now. */
  | "missing"
  /** Where it goes on this computer is not known, as when its Linux distribution is gone. */
  | "unset"
  /** The system does not let Tisty in. */
  | "barred"
  /**
   * What it was suggested by leads somewhere else now. It is read as before, and nothing is written
   * there until the person chooses again.
   */
  | "moved"
  /** It is in a Linux distribution that is not running. Tisty does not start it. */
  | "stopped";

/** What a plugin does in a place. */
export type PlaceUse =
  /** Reads what is there. It needs files.read, or files.pick when it is files for once. */
  | "read"
  /** Brings what is there into Tisty. It needs mirror.in. */
  | "in"
  /** Writes there. It needs mirror.out. */
  | "out"
  /** Writes there texts that another program reads and obeys. It needs mirror.obeyed. */
  | "obeyed"
  /** Writes there what another program runs, and its settings. It needs mirror.runnable. */
  | "runnable";

/** What the person chose. */
export interface PlacesChosen {
  /** How it ended. */
  readonly answer: Outcome;
  /** What they chose. Empty when they said no. */
  readonly items: readonly PlaceCard[];
}

/** A header that servers read a key from. In any other, one could tell it back. */
export type SecretHeader =
  | "authorization"
  | "api-key"
  | "dd-api-key"
  | "ocp-apim-subscription-key"
  | "private-token"
  | "x-access-token"
  | "x-api-key"
  | "x-auth-token"
  | "x-figma-token"
  | "x-goog-api-key"
  | "x-rapidapi-key"
  | "x-redmine-api-key"
  | "x-shopify-access-token"
  | "x-subscription-token"
  | "x-vault-token"
  | "xi-api-key";

/**
 * How Tisty sends a secret the person saved, in a header of its own. The plugin names it and never
 * sees it.
 */
export type SecretSent =
  /** In authorization, after the word Bearer. */
  | {
      readonly as: "bearer";
      /** The id of a secret in the manifest's settings. */
      readonly setting: string;
      readonly user?: never;
      readonly name?: never;
    }
  /** In authorization, as the password of a user, after the word Basic. */
  | {
      readonly as: "basic";
      /** The id of a secret in the manifest's settings. */
      readonly setting: string;
      /** Whose password it is, with no colon in it. */
      readonly user: string;
      readonly name?: never;
    }
  /** As the whole of a header. */
  | {
      readonly as: "header";
      readonly name: SecretHeader;
      /** The id of a secret in the manifest's settings. */
      readonly setting: string;
      readonly user?: never;
    };

/** One part of a form, with one of text, bytes and file. */
export interface SentPart {
  /** What the server calls the part. */
  readonly name: string;
  /** What it holds, in base64. */
  readonly bytes?: string;
  /** The file it holds, as files.list names it. */
  readonly file?: Thing;
  /**
   * What the file is called, with its ending, which also tells its type. Left out, one of file
   * keeps its own name, and text or bytes go as no file.
   */
  readonly fileName?: string;
  /** What it says, up to 500 KB of text. */
  readonly text?: string;
}

/** What a piece is to be turned into. */
export type ShapeInto =
  /** What a file says, into Markdown. */
  | "markdown"
  /** What Tisty holds, into what the file says. */
  | "file";

/** What a piece turned into. */
export interface Shaped {
  /**
   * Each one, in order. Those with the same key are put together. Into a file, one alone, with no
   * key and no fields.
Empty when the piece has nothing to bring. A file with none in any piece
   * waits.
   */
  readonly items: readonly ShapedOne[];
}

/** One document a piece turns into. */
export interface ShapedOne {
  /** What its fields say, on top of those the text writes. */
  readonly fields: Readonly<Record<string, string | number | boolean | readonly string[]>>;
  /**
   * What tells it apart from the others of the same file, the same each time. Null when the file is
   * only one.
   */
  readonly key: string | null;
  /** What it says. */
  readonly text: string;
}

/** The account the person signed in to. */
export interface SignedIn {
  /** Its name for network.fetch, which puts the key by itself, or null when they said no. */
  readonly account: string | null;
  /** How it ended. */
  readonly answer: Outcome;
}

/** The site the person gave. */
export interface SiteGiven {
  /**
   * The address, for network.fetch, or null when they said no. Every page of its site is given with
   * it, on that very port.
   */
  readonly address: string | null;
  /** How it ended. */
  readonly answer: Outcome;
  /** Whether it is this computer or the person's own network. */
  readonly local: boolean;
}

/** A place a plugin suggests. */
export interface Suggest {
  /**
   * Where it is: {home}/notes, {env:NOTES_HOME|{home}/notes} for a folder a variable may move, or
   * {home}/notes-* for each whose name starts so.
   */
  readonly at: string;
  /**
   * What the plugin calls it: lowercase letters, digits and hyphens. It names the place on every
   * computer.
   */
  readonly place: string;
  /**
   * What the person sees it called, such as Notes, always with where it is. It takes no slashes.
   * Left out, or with a * in at, the name of its folder.
   */
  readonly title?: string;
}

/** What a request does. */
export type Verb = "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE";

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** What happened to each thing. */
export interface Activities {
  /** One for each thing asked for, in the same order. */
  readonly items: readonly ActivityItem[];
}

/** What happened to one thing. */
export interface Activity {
  /** What it was called for, the same way. */
  readonly about: readonly ActivityShare[];
  /**
   * Each day asked for, one with nothing too. The first and the last hold only what came within the
   * time asked for.
   */
  readonly days: readonly ActivityDay[];
  /** How many runs of the time asked for ended each way. */
  readonly ends: readonly EndShare[];
  /**
   * The latest things that happened in the time asked for, the last first: fifty at most, or twenty
   * when more than twenty things were asked for.
   */
  readonly latest: readonly Deed[];
  /**
   * What Tisty remarks of it, whatever days were asked for: how its runs go, what is worth a look
   * in its text, and what is left before it has a score. Facts are in the rest.
   */
  readonly notes: readonly ActivityNote[];
  /** Which agents are at it now. Only of a task. */
  readonly now: readonly MadeBy[];
  /**
   * What that score is made of. They come before the score does, and empty when Tisty weighs
   * nothing of it.
   */
  readonly parts: readonly ScorePart[];
  /**
   * Where it ran, the same way: the name of each Linux distro, and null for this computer itself.
   * Empty without platform.wsl.
   */
  readonly places: readonly ActivityShare[];
  /**
   * From 1 to 5 how well it has gone since it last changed, whatever days were asked for, or null
   * when it is too soon to tell or Tisty weighs nothing of it.
   */
  readonly score: number | null;
  /**
   * Since when its runs and its reads are counted, in UTC: thirty days at most, never before it was
   * there or the plugin could read it, nor before the day after something out of reach last had its
   * name, nor, for its runs, before countFrom, or before the person set the count back when neither
   * that nor from was sent. Null when neither is known.
   */
  readonly since: string | null;
  /**
   * How long the slow ones take, in milliseconds: nine in ten take that at most. Reckoned the same
   * way, or null with fewer than ten timed.
   */
  readonly slowMs: number | null;
  /** The runs that took longest in the time asked for, five at most. */
  readonly slowest: readonly Deed[];
  /**
   * How long half of its runs take at most, in milliseconds, or null with fewer than five timed. It
   * looks at the runs of the time asked for, of the version that ran last in it, and the latest
   * weigh the most.
   */
  readonly typicalMs: number | null;
  /**
   * The names of the programs that may use it with Tisty seeing nothing of it. While there is one,
   * no use counted is not proof of no use.
   */
  readonly unseen: readonly string[];
  /**
   * How each version that ran went, the latest first, ten at most. Empty when the plugin may not
   * read its history.
   */
  readonly versions: readonly RunVersion[];
  /** Who ran it or read it in the time asked for, whoever did it most first, ten at most. */
  readonly who: readonly ActivityShare[];
}

/** What happened in one day. */
export interface ActivityDay {
  /**
   * How many times it changed, or null when that is not known: the day has not come, it was not
   * there yet or was out of reach of the plugin, or it is a script. What was written in the journal
   * of a task counts only for who holds tasks.journal.
   */
  readonly changes: number | null;
  /** The day. */
  readonly day: string;
  /**
   * How many of those did not end well: every end but ran, not-allowed and off, and for a script a
   * code other than zero too, unless its author wrote what to answer to that code or Tisty did not
   * note whether they had. Null when runs is.
   */
  readonly failed: number | null;
  /**
   * How many times it was read to be put to use, or null when that is not known: Tisty does not see
   * who reads a thing like it, the person does not let it look, its text is not here yet, the day
   * is before since, or something out of reach has its name, or may have had it that day, since
   * reads are kept by name. Reads under a name count from the day after it was given that name, and
   * that day is null. Each /name the person wrote counts, even when what ran was something else
   * with that name. Zero is that Tisty looked and nobody did.
   */
  readonly reads: number | null;
  /**
   * How many times it was called to run, also while the person had it off, or null when that is not
   * known: it is not something that runs, its text is not here yet, the day is before since, or
   * something out of reach has its name, or may have had it that day. Calls are kept by name, and
   * are told of the first that has it. Zero is that nothing called it.
   */
  readonly runs: number | null;
  /**
   * How many of those stopped what called it, or null when runs is or none of them says it. A run
   * of a script says it only when it gave an answer its author wrote, which tells whether it stops
   * the caller.
   */
  readonly stopped: number | null;
  /** How long all of them took, in milliseconds, or null when runs is. */
  readonly tookMs: number | null;
  /**
   * How many words it had at the end of the day, or null when that is not known: it was not there
   * yet or was out of reach of the plugin, its text of then is not kept, or it is not a document.
   */
  readonly words: number | null;
}

/** What happened to one of the things asked for. */
export interface ActivityItem {
  /**
   * What happened to it, or null when it is not there or the plugin may not know of it, also for
   * want of the permission to read things like it. They are never told apart. The call is refused
   * for what is lacking only when it is lacking for everything asked for.
   */
  readonly activity: Activity | null;
  /** The thing, as it was asked for. */
  readonly of: Thing;
}

/** A remark of Tisty's. */
export interface ActivityNote {
  /** The words, in the person's language. */
  readonly said: string;
  /** How it sounds. */
  readonly tone: NoteTone;
}

/** What its runs or its reads that have something in common add up to. */
export interface ActivityShare {
  /** What kind of hand it was, in who, or null in the other lists. */
  readonly kind: Maker | null;
  /** What they have in common, or null when nothing said it. */
  readonly name: string | null;
  /**
   * How many of them stopped what called it, or null when they are reads or none of them says it.
   */
  readonly stopped: number | null;
  /** How many there were. */
  readonly times: number;
  /** How long they took in all, in milliseconds. */
  readonly tookMs: number;
}

/** How the two differ. */
export interface Compared {
  /** Whether what changed is longer than the lines told of it. */
  readonly cut: boolean;
  /** Whether how the lines end differs too, which no line shows. */
  readonly endings: boolean;
  /** Each run of lines, in order. */
  readonly items: readonly Difference[];
  /** What to send back as after for the part that follows, or null when this is the last. */
  readonly next: string | null;
  /** How many passwords or keys are covered in them. */
  readonly veiled: number;
}

/** One thing that happened. */
export interface Deed {
  /**
   * What it was called for, by the name the caller gives it, when it was run and that was said, or
   * null.
   */
  readonly about: string | null;
  /** When, in UTC. */
  readonly at: string;
  /** Who did it. */
  readonly by: MadeBy;
  /** The code it ended with, when it was run, or null. */
  readonly code: number | null;
  /** How it ended, when it was run, or null. */
  readonly ended: RunEnd | null;
  /** What was done. */
  readonly kind: DeedKind;
  /**
   * Whether it stopped what called it, when it was run, or null when nothing says it. A run of a
   * script says it only when it gave an answer its author wrote.
   */
  readonly stopped: boolean | null;
  /** How long it took, in milliseconds, when it was run, or null. */
  readonly tookMs: number | null;
  /**
   * The version it left, as history.list names it, or null when it is not kept, something of it is
   * covered or the plugin may not read its history.
   */
  readonly version: string | null;
}

/** What somebody did to it. */
export type DeedKind =
  /** Changed it. */
  | "changed"
  /** Read it. */
  | "read"
  /** Ran it. */
  | "ran";

/** Some lines one after another that changed the same way. */
export interface Difference {
  /** What became of them. */
  readonly change: LineChange;
  /** The number of the first one in what it is, from 1, or null when it is not there. */
  readonly now: number | null;
  /** The lines. */
  readonly text: string;
  /** The number of the first one in what it was, from 1, or null when it is not there. */
  readonly was: number | null;
}

/** Something written and not saved yet. */
export interface DraftCard {
  /** When it was last held, in UTC. */
  readonly at: string;
  /** Its name for the other calls. */
  readonly draft: string;
  /**
   * Names that text. A page that takes it sends this from then on; one that does not goes on with
   * the one it had.
   */
  readonly print: string;
  /** Whether what it was written over is still there. */
  readonly state: DraftState;
  /** What is written so far. Another page may have written part of it. */
  readonly text: string;
  /** Where it goes once it is saved. */
  readonly to: DraftFor;
  /** What Tisty does with it once its page closes. */
  readonly whenClosed: WhenClosed;
  /** Whether Tisty never puts it together with what somebody else wrote. */
  readonly whole: boolean;
}

/** Where a draft goes once it is saved. */
export type DraftFor =
  /** A document or an entry that is there. */
  | {
      /** The document, or the entry. */
      readonly of: Thing;
      readonly block?: never;
      readonly doc?: never;
      readonly kind?: never;
      readonly note?: never;
      readonly title?: never;
    }
  /** The block this window has open. Only that window is given it. */
  | {
      /** Which one. */
      readonly block: TheBlock;
      readonly of?: never;
      readonly doc?: never;
      readonly kind?: never;
      readonly note?: never;
      readonly title?: never;
    }
  /** An entry that is not there yet, in a document that is. */
  | {
      /**
       * The id of the document that takes it, as docs.addEntry takes it in place of kind. It goes
       * in no other: once that one is gone, it waits. Only one whose entries are notes takes it: a
       * section needs a heading, and a day its date.
       */
      readonly doc: string;
      readonly of?: never;
      readonly block?: never;
      readonly kind?: never;
      readonly note?: never;
      readonly title?: never;
    }
  /** An entry that is not there yet, in the document of a type. */
  | {
      /**
       * The type of document that takes it, as docs.addEntry takes it. Which one, when there are
       * several, Tisty says.
       */
      readonly kind: string;
      /** Whether it is a short note and not words, as docs.addEntry takes it. */
      readonly note?: boolean;
      /**
       * How to name the document that takes it, if there is none yet, as docs.addEntry takes it.
       */
      readonly title?: string;
      readonly of?: never;
      readonly block?: never;
      readonly doc?: never;
    };

/** Whether what a draft was written over is still there. */
export type DraftState =
  /** It is, and says the same. */
  | "same"
  /**
   * It is, and says something else by now. Saving puts both together, or waits if the draft is
   * whole.
   */
  | "changed"
  /** It is not there any more. */
  | "lost";

/** How many runs ended the same way. */
export interface EndShare {
  /** How they ended. */
  readonly ended: RunEnd;
  /** How many did. */
  readonly times: number;
}

/** When to keep a version. */
export type KeepWhen =
  /** Now, and no more. */
  | "now"
  /**
   * Each time the document changes, from now on. Not for a file: keep one now each time
   * places.changed tells of its folder.
   */
  | "always"
  /** No longer each time it changes. The versions already kept stay. */
  | "never";

/** What became of some lines. */
export type LineChange =
  /** They say the same. */
  | "same"
  /** They are only in what it is. */
  | "added"
  /** They are only in what it was. */
  | "removed";

/** One page of a list that can be read to its end. */
export interface ListOfDraftCard {
  /** What this page holds. */
  readonly items: readonly DraftCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfReviewCard {
  /** What this page holds. */
  readonly items: readonly ReviewCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfScriptCard {
  /** What this page holds. */
  readonly items: readonly ScriptCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfVersionCard {
  /** What this page holds. */
  readonly items: readonly VersionCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** Who did something. */
export interface MadeBy {
  /** Whose hand. */
  readonly kind: Maker;
  /** What the plugin or the agent is called, or null. */
  readonly name: string | null;
}

/** Whose hand did something. */
export type Maker =
  /** The person's. */
  | "person"
  /** A plugin's. */
  | "plugin"
  /** An agent's. */
  | "agent"
  /** It came from outside Tisty. */
  | "outside";

/** How a remark sounds. */
export type NoteTone =
  /** All is well. */
  | "good"
  /** Worth knowing. */
  | "plain"
  /** Worth a look. */
  | "warning";

/** How a script ended. */
export interface ProcessEnded {
  /**
   * Done when they said yes and it ran, however it ended; declined when they said no, which is no
   * error.
   */
  readonly answer: Answer;
  /**
   * The code it ended with, or null when it was cut, by its time or by the person, or did not run.
   */
  readonly code: number | null;
  /** What it wrote to its error output, up to 64 KB, or null when it did not run. */
  readonly error: Body | null;
  /** What it wrote to its standard output, when output asked for it, or null. */
  readonly output: ProcessOutput | null;
  /** Whether it was cut for running too long. */
  readonly timedOut: boolean;
  /** How long it ran, in milliseconds, or null when it did not. */
  readonly tookMs: number | null;
  /**
   * How many lines of what it wrote, to either, hold a password or a key Tisty knows. They come
   * covered. When that is not enough, all it wrote there comes empty and counts as one at least.
   * Tisty does not tell which.
   */
  readonly veiled: number;
}

/** What a script wrote to its standard output, read as UTF-8. */
export interface ProcessOutput {
  /**
   * Whether there was more than fits. Then it ends at a space or at the end of a line, never in the
   * middle of a word.
   */
  readonly cut: boolean;
  /**
   * The words, up to 1 MB, as they were written, but for the lines that come covered. Empty when a
   * password or a key Tisty knows could not be covered line by line.
   */
  readonly text: string;
}

/** One thing that waits for the person to decide. */
export interface ReviewCard {
  /** When it came, in UTC. For a clash, when the last of the two sides changed. */
  readonly at: string;
  /**
   * For a change, what it was proposed over, for history.compare to take: the document while it
   * still says that, or the version that said it. Null when that is not kept, when the plugin may
   * not read it, or for anything else.
   */
  readonly before: Thing | null;
  /** Who it comes from. */
  readonly by: MadeBy;
  /**
   * Which computer it was written on, or null when Tisty does not know, as for the file of a clash.
   */
  readonly computer: ReviewComputer | null;
  /**
   * What the document is or would be, as docs.list says it in kind. Null for one the plugin may not
   * read.
   */
  readonly docKind: string | null;
  /**
   * What docs.get would give as fields of the words that wait. Null when they have none, when it
   * was not asked for, when the plugin may not read those words, or when what waits is not a whole
   * document.
   */
  readonly fields: FieldsRead | null;
  /** What waits. */
  readonly kind: ReviewKind;
  /** Whether the plugin itself proposed it, so it may take it back. */
  readonly mine: boolean;
  /**
   * For a clash, the plugin's own mirror it waits in, by the name the plugin gave it. Null for the
   * others.
   */
  readonly mirror: string | null;
  /**
   * What the person should know before they decide, as that the document changed since. One line
   * each, in their language.
   */
  readonly notes: readonly string[];
  /** What it is about, or null when it is not there yet. */
  readonly of: Thing | null;
  /** For a clash, the place its file is in, by the name the plugin gave it. Null for the others. */
  readonly place: string | null;
  /** Names the words that wait, for reviews.open to show those very ones. */
  readonly print: string;
  /** Its name for the other calls. */
  readonly review: string;
  /** What it is, in the person's language. */
  readonly said: string;
  /**
   * What to look at with care in the words that wait: only what the change brings where before says
   * what there was, and otherwise all. In a document, what reaches the network or reads credentials
   * is looked for in its blocks of code alone. Empty when nothing was found, and null when Tisty
   * cannot tell the plugin, as when it may not read those words.
   */
  readonly signs: readonly ReviewSign[] | null;
  /** What it would be called, by the words that wait, or null when they give no title. */
  readonly title: string | null;
  /** Why, as who proposed it told the person, or null. */
  readonly why: string | null;
  /** What docs.get would give as wordsFields of the words that wait, or null. */
  readonly wordsFields: FieldsRead | null;
}

/** Which computer something was written on. */
export type ReviewComputer =
  /** The one the plugin runs on. */
  | "this"
  /** Another one of the person. */
  | "another";

/** What waits for the person. */
export type ReviewKind =
  /** Somebody proposes a change. */
  | "change"
  /** Somebody proposes something new. */
  | "new"
  /**
   * What is in Tisty and its file in a mirror of the plugin say something else, and the person
   * chooses.
   */
  | "clash";

/** What the window marks for the person to begin with. They decide. */
export type ReviewLeaning =
  /** Take what is proposed. */
  | "take"
  /** Leave it as it is in Tisty. */
  | "leave"
  /** Put both together. */
  | "merge";

/** How opening the window ended. */
export interface ReviewOpened {
  /** Done once it was opened, whatever they chose there. */
  readonly answer: Outcome;
  /**
   * The document made there, when it was a new one some plugin or agent proposed and this one may
   * read it.
   */
  readonly things: readonly Thing[];
}

/** How something the plugin proposed ended. */
export interface ReviewOutcome {
  /** Done when the person took it, declined when they left it, and waiting until they decide. */
  readonly answer: Outcome;
  /** The document made from it, when it proposed a new one and the plugin may read it. */
  readonly things: readonly Thing[];
}

/**
 * Something in the words that wait for the person to look at with care. It is no verdict, and a
 * word in a script may give one by mistake.
 */
export type ReviewSign =
  /** They hold a password or a key that Tisty knows as such. */
  | "secret"
  /** They run what they download. */
  | "fetched"
  /** Their code reaches the network. */
  | "network"
  /** Their code reads credentials. */
  | "credentials";

/** How a run ended. */
export type RunEnd =
  /** It ran to its end. The code says what it answered. */
  | "ran"
  /** It broke while it ran. */
  | "failed"
  /** It ran out of time. */
  | "timed-out"
  /** What called it did not wait for its end. */
  | "cut"
  /** It could not start. */
  | "not-started"
  /** What it is written for is not on this computer. */
  | "no-interpreter"
  /** The Linux distro it runs in could not be read. */
  | "no-distro"
  /** It is not set up on this computer. */
  | "not-set-up"
  /** The person has not allowed it there. */
  | "not-allowed"
  /** It is no longer what the person allowed. */
  | "changed"
  /** The person had it off. */
  | "off";

/** How one of its versions went. */
export interface RunVersion {
  /** How many times it ran since then. */
  readonly runs: number;
  /**
   * From 1 to 5, that of the latest text that ran enough where several read the same once covered,
   * or null when it ran too little to tell.
   */
  readonly score: number | null;
  /**
   * When it first ran, in UTC, since countFrom or else since the person set the count back if they
   * did, whatever days were asked for.
   */
  readonly since: string;
  /** The version, as history.list names it, or what it says now by the name it would have there. */
  readonly version: string;
}

/** One of the parts the score is made of. */
export interface ScorePart {
  /** What could make it better, in the person's language, or null when there is nothing to do. */
  readonly advice: string | null;
  /** What it looks at, in the person's language. */
  readonly name: string;
  /** What was seen, in the person's language. */
  readonly said: string;
  /**
   * From 1 to 5 how well this part goes, or null when it is too soon to tell or there is nothing to
   * tell it by.
   */
  readonly score: number | null;
}

/** What a line answers while some conditions hold. */
export interface ScriptAnswer {
  /**
   * What it answers, by how the script ended. An end with no row hands on what the script wrote.
   * Left out, the script does not run at all.
   */
  readonly rows?: readonly ScriptRow[];
  /** What has to hold, all of it. Left out, it always does. */
  readonly when?: readonly ScriptWhen[];
}

/** A script to approve, with all that says how it runs. */
export interface ScriptAsked {
  /**
   * Its name, in lowercase letters, digits, dots, dashes and underscores, up to 64. It ends in
   * .ps1, .sh, .py or .js, and that says what runs it. One of Python names utf-8 as its encoding,
   * or none.
   */
  readonly name: string;
  /**
   * A file of a place the plugin may read, that holds the script: it needs what files.read needs
   * for it. Tisty reads it when it asks, the person is shown the file too, and the plugin is not
   * told what it holds. If the file changes later the approved one goes on running as it was, and
   * asking again brings in the change. One of the two is said, this or script.
   */
  readonly from?: Thing;
  /**
   * The variables that load code and that it still takes from its caller, as NODE_PATH or
   * PYTHONPATH. The person is told. Left out, none.
   */
  readonly keeps?: readonly string[];
  /**
   * The ways to call it. Left out, there is one, with no name, that hands on all as the script
   * writes it.
   */
  readonly lines?: readonly ScriptLine[];
  /**
   * What it hangs from: a document, one of its entries, a task or a folder the plugin may read. An
   * entry counts as its document. While that is in the trash the script does not run. Once it is
   * deleted for good, here or on another computer, the approval goes with it, as with
   * processes.drop. Tisty sees to it while it is open. Left out, it hangs from nothing.
   */
  readonly of?: Thing;
  /**
   * A folder the person gave for good, as places.list names it. Whatever it was given for, the
   * script may write there. One inside a Linux distribution of WSL has the script run in that
   * distribution, and needs platform.wsl. Once the person takes that folder back or gives another
   * under that name, the script stops, and runs again only with a new yes. With where as caller
   * only the distribution counts, so one that is in none is refused, nothing of this folder is used
   * and taking it back stops nothing.
   */
  readonly place?: string;
  /**
   * The script, whole. The person reads all of it before they say yes. Left out, it is the one from
   * says.
   */
  readonly script?: string;
  /** How long it may take, in seconds. Left out, a minute. */
  readonly seconds?: number;
  /**
   * In which programs it will be used and when, in a few words. The person reads them as yours,
   * since Tisty cannot check them. No part of what they approve: a change in these words alone asks
   * nothing. Left out, none are shown.
   */
  readonly used?: string;
  /** Where it works. Left out, in its place. */
  readonly where?: ScriptWhere;
}

/**
 * A line another program calls a script with. It stays the same for as long as the script is
 * approved.
 */
export interface ScriptCall {
  /** What to start it with, each as it goes. */
  readonly args: readonly string[];
  /** Its name, or null when the script has a single line with none. */
  readonly line: string | null;
  /** The program to start, which is Tisty's own on this computer. */
  readonly program: string;
  /** All of that written as one text, with its quotes. */
  readonly written: ScriptWritten;
}

/** A script and the lines it is called with. */
export interface ScriptCalls {
  /** Its lines, in the order they were sent. */
  readonly lines: readonly ScriptCall[];
  /** Its name. */
  readonly script: string;
}

/** A script the person approved. */
export interface ScriptCard {
  /** When the person approved it, or null when that cannot be read. */
  readonly at: string | null;
  /** The lines it is called with. */
  readonly lines: readonly ScriptCall[];
  /**
   * What it hangs from, or null when it hangs from nothing or from something the plugin may not
   * read now.
   */
  readonly of: Thing | null;
  /** Its place, as places.list names it, or null when it has none. */
  readonly place: string | null;
  /** Its name. */
  readonly script: string;
  /** How long it may take, in seconds, or null when that cannot be read. */
  readonly seconds: number | null;
  /** Whether a call would run it now. */
  readonly state: ScriptState;
  /** Where it works, or null when that cannot be read. */
  readonly where: ScriptWhere | null;
}

/** A way for a script to end that is no code of its own. */
export type ScriptEnd =
  /** It gave a code no other row names, or none at all. */
  | "any-other"
  /** It ran out of time, and was stopped with all it started. */
  | "late"
  /** It could not run. */
  | "not-run";

/** One of the ways to call a script. */
export interface ScriptLine {
  /** Its name, in lowercase letters, digits and dashes. */
  readonly line: string;
  /**
   * The field of what the caller sends in that says what the call is for, such as the name of a
   * tool. Of its value, the plain letters, the digits and _ - . : @ are kept with the run, up to
   * 64, for the person to know it by, and nothing else of what came. To look at it, the caller has
   * the same time and the same limits as for the conditions. Left out, nothing is kept.
   */
  readonly about?: string;
  /**
   * What it answers its caller. The first whose conditions hold is the one that counts. Left out,
   * all is handed on as the script writes it. When one does, nothing goes out until the script
   * ends, and of what it wrote, up to 1 MB of output and 64 KB of errors. For the ones that look at
   * a field, the caller has ten seconds to send in all it has, up to 16 MB, as JSON. When it is
   * something else or does not come whole, the script does not run and the caller is told with code
   * 1.
   */
  readonly answers?: readonly ScriptAnswer[];
  /**
   * The variables the script finds when it is called this way, named in capital letters, digits and
   * underscores. The ones known to say where code is loaded from are refused, and so are the ones
   * Tisty's own programs read, such as TISTY_DATA.
   */
  readonly vars?: Readonly<Record<string, string>>;
}

/**
 * Keeps an answer from coming again and again, as when a mail program calls for each message and is
 * to answer once in each conversation. It remembers what it said for a week. Kept back, the caller
 * is told nothing and all is well.
 */
export interface ScriptRepeat {
  /** The fields of what the caller sends in that tell one of its rounds from another. */
  readonly by: readonly string[];
  /** How often it may come. */
  readonly times: ScriptTimes;
  /**
   * The field where the caller itself says whether it had this answer just before, as one that
   * tries again may.
   */
  readonly told?: string;
}

/** What a line answers when its script ends one way. */
export interface ScriptRow {
  /** How it ended. No two rows of an answer say the same. */
  readonly on: number | ScriptEnd;
  /**
   * The code. Left out, the script's own. When it gave none: 1 if something else ended it, and 0 if
   * it ran out of time or could not run.
   */
  readonly code?: number;
  /** What goes to the errors. Left out, what the script wrote there. */
  readonly errors?: ScriptSays;
  /** What goes to the output. Left out, what the script wrote there. */
  readonly output?: ScriptSays;
  /** How often this may be answered. Left out, every time. */
  readonly repeat?: ScriptRepeat;
  /**
   * Whether this answer stops what the caller was about to do. The person reads it as yours, and it
   * is kept with the run. Left out, it does not.
   */
  readonly stops?: boolean;
}

/** Words a line writes in place of the script's own. */
export interface ScriptSays {
  /**
   * The words. Where they say {{errors}} go the script's own errors, and {{errors:json}} fits them
   * inside a JSON string: their first 2000 characters. Empty, nothing is written.
   */
  readonly text: string;
  /** What goes in that spot when the script wrote no errors. Left out, nothing. */
  readonly silent?: string;
  /**
   * Whether those errors go without the spaces and line ends around them. Left out, they go as they
   * are.
   */
  readonly trim?: boolean;
}

/** Whether a call to a script would run it now. */
export type ScriptState =
  /** It would. */
  | "ready"
  /** The person paused it. */
  | "paused"
  /** What it hangs from is in the trash. It runs again once that is back. */
  | "away"
  /** Its place is not there, leads somewhere else or was taken back. */
  | "place-missing"
  /** Its Linux distribution is no longer on this computer. */
  | "distro-missing"
  /** What Tisty keeps of it is not what the person approved. It takes a new yes. */
  | "changed"
  /** The program that ran it when the person approved it is not there now. It takes a new yes. */
  | "no-program"
  /** This version of Tisty cannot read what was approved. It can still be dropped. */
  | "unreadable";

/** How often one answer may come. */
export type ScriptTimes =
  /** Once in a round. When none of those fields comes, every time. */
  | "once"
  /** Never twice in a row. When none of those fields comes, never. */
  | "not-twice";

/** Something of the caller's that is there, or is not. */
export type ScriptWhen =
  /** A field at the top of the JSON it sends in. One that is null is not there. */
  | {
      /** Its name. */
      readonly field: string;
      /** Whether it has to be there, or to be missing. */
      readonly there: boolean;
      readonly var?: never;
    }
  /** A variable of its environment. */
  | {
      /** Whether it has to be there, or to be missing. */
      readonly there: boolean;
      /** Its name. */
      readonly var: string;
      readonly field?: never;
    };

/** Where a script works. */
export type ScriptWhere =
  /** In its place, or in an empty folder of Tisty's when it has none. */
  | "place"
  /** In the folder of whoever calls it, whichever that is. */
  | "caller";

/**
 * The same call as one text, for a program that keeps the line of a shell. Each gives the script's
 * own code.
 */
export interface ScriptWritten {
  /** For cmd, or null when Tisty is in a folder that no line of cmd can name. */
  readonly cmd: string | null;
  /** For PowerShell. */
  readonly powershell: string;
  /** For sh and those that read as it does. */
  readonly sh: string;
}

/** What the person approved. */
export interface ScriptsKept {
  /** How it ended. */
  readonly answer: Outcome;
  /** Each script with its lines. Empty when they said no. */
  readonly items: readonly ScriptCalls[];
}

/** The block a window of the plugin has open. */
export type TheBlock =
  /** The one of the window that asks. */
  "open";

/** What a thing says, in words. */
export interface ThingRead {
  /** What to send back as after for the part that follows, or null when this is the last. */
  readonly next: string | null;
  /** The thing. */
  readonly of: Thing;
  /** Names what it says, to send with a write. */
  readonly print: string;
  /** What it says, or this part of it. */
  readonly text: string;
  /** How many passwords or keys are covered in it. */
  readonly veiled: number;
}

/** One version. */
export interface VersionCard {
  /** When it was kept, in UTC. */
  readonly at: string;
  /**
   * Who wrote it, or null when Tisty does not know or something of it is covered. Always null for a
   * file.
   */
  readonly by: MadeBy | null;
  /** How many bytes it holds, with each password and key as short as its mark. */
  readonly bytes: number;
  /**
   * Whether it is the first one of a file, which stays however many come after. False for a
   * document.
   */
  readonly first: boolean;
  /** The name this plugin gave it, or null. Always null for a file. */
  readonly name: string | null;
  /** The document or the file with that version, to name it in the other calls. */
  readonly of: Thing;
}

/** What Tisty does by itself with what is held once its page closes. */
export type WhenClosed =
  /**
   * It is saved when it goes in cleanly, and kept when it does not. Of a block, without
   * blocks.write, it is as ask.
   */
  | "save"
  /** It is kept, and nobody is asked. */
  | "keep"
  /** It is kept, and the window of a block asks the person before it closes over it. */
  | "ask";

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** The proposal the words of a hook came from. */
export interface HookCame {
  /** When the person approved it. */
  readonly at: string;
  /** The assistant by its name, or a plugin by its id. Null when it said none. */
  readonly via: string | null;
}

/** A WSL distribution a hook can run in. */
export interface HookDistro {
  /** Its id, as platform.listWsl gives it. */
  readonly id: string;
  /** Whether the copy that runs is still there. */
  readonly kept: boolean;
  /** Its name. */
  readonly name: string;
  /** Whether it is registered there. */
  readonly state: HookDistroState;
}

/** Whether a hook is registered in a WSL distribution. */
export type HookDistroState = "registered" | "changed" | "waiting";

/** An entry of an assistant's own file that a hook was brought from. */
export interface HookEntry {
  /** The id of the assistant. */
  readonly agent: string;
  /** The file, named as path in AgentPlace. */
  readonly path: string;
  /** How it stands. */
  readonly state: HookEntryState;
}

/** What to do with the entry a hook was brought from. */
export type HookEntryDo =
  /** Takes it out. */
  | "take"
  /** Puts it back. */
  | "return"
  /** Leaves out for good one that is out with nothing in its place. */
  | "forget";

/** How an entry a hook was brought from stands. Only one on offer can be taken out. */
export type HookEntryState =
  /** The hook is not registered yet. */
  | "waiting"
  /** It can be taken out. */
  | "offer"
  /** It is out, and Tisty's runs in its place. */
  | "taken"
  /** It is out, with nothing of Tisty's running in its place. */
  | "left-out"
  /** It changed since. */
  | "changed"
  /** The file has it more than once. */
  | "twice"
  /** It runs at another moment, or for other tools, than the hook. */
  | "other-moment"
  /** Its script changed since. */
  | "script-changed"
  /** It answers its assistant by what it prints. */
  | "speaks"
  /** It looks for files beside it. */
  | "beside"
  /** The file lies behind a link. */
  | "link";

/** Which hooks to list. */
export type HookKind =
  /** The ones Tisty holds. */
  | "tisty"
  /** The ones already in the files of the assistants. */
  | "found";

/** A hook, of Tisty or found in a file of an assistant. */
export type HookListed =
  /** One Tisty holds, as a document of Agents. */
  | {
      /** The ids of the assistants it is for. */
      readonly agents: readonly string[];
      /** When it runs. */
      readonly event: HookEvent;
      /** Whether it is for all the person's computers. */
      readonly everyone: boolean;
      /** The id of its document. */
      readonly id: string;
      readonly kind: "tisty";
      /** Its name, as a file. */
      readonly name: string;
      /** Whether it is registered. */
      readonly state: HookState;
      /** How many seconds it may take. */
      readonly timeoutSeconds: number;
      /** Which tools it runs around. */
      readonly tools: HookTools;
      readonly command?: never;
      readonly fits?: never;
      readonly key?: never;
      readonly matcher?: never;
      readonly unfit?: never;
      readonly warns?: never;
    }
  /** One already in the files of the assistants. */
  | {
      /** The ids of the assistants that run it. */
      readonly agents: readonly string[];
      /**
       * The command it runs, as the person wrote it but with their folder as {home}. Null when
       * Tisty knows a secret in it.
       */
      readonly command: string | null;
      /** When it runs, or null when Tisty has no such moment. */
      readonly event: HookEvent | null;
      /** What the matcher could be changed to. */
      readonly fits: readonly string[];
      /** What names it, to bring it with agents.createHook. */
      readonly key: string;
      readonly kind: "found";
      /**
       * The words that pick its tools, or null when there are none or Tisty knows a secret in them.
       */
      readonly matcher: string | null;
      /** Its name, or null when it cannot be brought. */
      readonly name: string | null;
      /** How many seconds it may take. */
      readonly timeoutSeconds: number;
      /** Which tools it runs around, or null when Tisty cannot tell. */
      readonly tools: HookTools | null;
      /** Why it cannot be brought, or null when it can. */
      readonly unfit: HookUnfit | null;
      /** What the person should know first. */
      readonly warns: readonly HookWarning[];
      readonly everyone?: never;
      readonly id?: never;
      readonly state?: never;
    };

/** A hook of Tisty, whole. */
export interface HookLook {
  /** The ids of the assistants it is for. */
  readonly agents: readonly string[];
  /** The proposal its words came from, or null. */
  readonly came: HookCame | null;
  /** The WSL distributions. Empty without platform.wsl. */
  readonly distros: readonly HookDistro[];
  /**
   * Whether the person lets AI assistants in Tisty. While it is false no hook runs, even a
   * registered one: each lets its call through.
   */
  readonly doorOpen: boolean;
  /** When it runs. */
  readonly event: HookEvent;
  /** The id of its document. */
  readonly id: string;
  /** Whether the copy that runs is still in Tisty's folder. */
  readonly kept: boolean;
  /** Its name, as a file. */
  readonly name: string;
  /** The kind of script nothing on this computer runs, as py, or null. */
  readonly needs: string | null;
  /** The entries it was brought from. */
  readonly originals: readonly HookEntry[];
  /** How it stands in each assistant. */
  readonly places: readonly HookPlace[];
  /** What it runs, or null when Tisty knows a secret in it. */
  readonly script: string | null;
  /** Whether it is registered. */
  readonly state: HookState;
  /** How many seconds it may take. */
  readonly timeoutSeconds: number;
  /** Which tools it runs around. */
  readonly tools: HookTools;
  /**
   * What names what its document says now, as the version of a meter names what ran. Null when
   * there is none.
   */
  readonly version: string | null;
}

/** What a hook of Tisty would override in an assistant. */
export interface HookOverride {
  /** The moment as the assistant names it, as PreToolUse, or null when it is the whole file. */
  readonly event: string | null;
  /** What it is. */
  readonly why: HookOverrideWhy;
}

/** What a hook of Tisty would override in an assistant. */
export type HookOverrideWhy =
  /**
   * The person has hooks for the same moment in the assistant's settings, which it stops reading
   * once its file of hooks has that moment.
   */
  | "settings"
  /**
   * The assistant still reads the person's hooks from its old file, and would stop once the new one
   * exists.
   */
  | "legacy"
  /** The person left that moment as an empty list. */
  | "emptied";

/** How a hook stands in the file of one assistant. */
export interface HookPlace {
  /** The id of the assistant. */
  readonly agent: string;
  /** Its name. */
  readonly name: string;
  /** The file, named as path in AgentPlace, or null when it has none here. */
  readonly path: string | null;
  /** The command Tisty looked for when the assistant is not installed, or null otherwise. */
  readonly sought: string | null;
  /** How it stands. */
  readonly state: HookPlaceState;
  /** Whether the assistant runs it only once the person approves it there too. */
  readonly trustedByHand: boolean;
  /** What it would override when state is would-override, or null. */
  readonly wouldOverride: HookOverride | null;
}

/** How a hook stands in the file of one assistant. */
export type HookPlaceState =
  /** It is registered in it. */
  | "there"
  /** It is not in it. */
  | "missing"
  /** It runs another Tisty. */
  | "astray"
  /** The person wrote it their own way, and Tisty leaves it as it is. */
  | "apart"
  /**
   * Tisty leaves it out, because it would override what the person has there.
   * HookPlace.wouldOverride says what.
   */
  | "would-override"
  /** Tisty could not read the file. */
  | "unread"
  /** The file is written in a way Tisty would spoil. */
  | "puzzling"
  /** The file lies behind a link, and Tisty follows none. */
  | "linked"
  /** The assistant has no such moment. */
  | "no-moment"
  /** The assistant is not on this computer. */
  | "not-installed";

/** Where a hook comes from. */
export type HookSource =
  /** It is made anew. */
  | "new"
  /** It is brought from a file of an assistant. */
  | "found";

/** Whether a hook is registered on this computer. */
export type HookState =
  /** What its document says runs here. */
  | "registered"
  /** It is not registered yet. */
  | "waiting"
  /** What was registered still runs, and its document says something newer. */
  | "changed"
  /** It has words the person has not approved, so it cannot be registered. */
  | "not-agreed"
  /** An assistant put it there, so it cannot be registered. */
  | "placed-by-agent"
  /** It is of another computer. */
  | "elsewhere"
  /** Agents does not carry it. */
  | "away";

/** How a try of a hook ended. */
export interface HookTried {
  /** Declined when the person said no, and then the rest is null or false. */
  readonly answer: Answer;
  /** What it ended with, or null when it did not end by itself. */
  readonly code: number | null;
  /**
   * What it wrote as an error. Empty when Tisty knows a secret in it, and null when it did not run.
   */
  readonly error: Body | null;
  /** The kind of script nothing there runs, as py, and then it did not run. Null otherwise. */
  readonly needs: string | null;
  /** Whether it was stopped for taking too long. */
  readonly timedOut: boolean;
  /** How long it took, or null when it did not run. */
  readonly tookMs: number | null;
}

/** Why a hook found in a file of an assistant cannot be brought. */
export type HookUnfit =
  /** Tisty does not write that moment for this assistant. */
  | "moment"
  /** Tisty does not write that matcher at that moment. */
  | "matcher"
  /** Its matcher covers fewer tools than the one Tisty writes. */
  | "narrower"
  /** It runs a command, not a script file. */
  | "inline"
  /** The path of its script depends on a variable or is relative. */
  | "variable"
  /** It passes the script arguments Tisty would not. */
  | "arguments"
  /** Its kind of script is not one Tisty runs, or its program does not run that kind. */
  | "extension"
  /** Its script is not there. */
  | "missing"
  /** Its script is outside the person's own folder. */
  | "outside"
  /** Its script is too large. */
  | "too-big"
  /** Its script is not text. */
  | "not-text"
  /** Its script holds a password or a key Tisty knows. */
  | "secret"
  /** The name of its file cannot be the name of a hook. */
  | "name-bad"
  /** There is a hook with that name. */
  | "name-taken";

/** What the person should know before bringing a hook. */
export type HookWarning =
  /** Somebody else wrote it. */
  | "third-party"
  /** It answers its assistant by what it prints. */
  | "speaks"
  /** It looks for files beside it. */
  | "beside";

/** One page of a list that can be read to its end. */
export interface ListOfHookListed {
  /** What this page holds. */
  readonly items: readonly HookListed[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

export type ThemeToken = keyof Theme;
export type Look = LookChangedArgs;

// The licences a plugin and each library it bundles may be under, as SPDX writes them.
export type PluginLicense =
  | `${"MIT" | "ISC" | "BSD-2-Clause" | "BSD-3-Clause"}${"" | " AND LicenseRef-ART-1.0"}`
  | "Apache-2.0"
  | "MPL-2.0"
  | `${"LGPL" | "GPL" | "AGPL"}-3.0${"" | "-only" | "-or-later"}`;

export type PluginPlatform = "windows" | "macos" | "linux";

export interface PluginPermission {
  readonly id: string;
  // `docs.locked`, `notices.show` and `agents.sessions` can only be asked for as optional.
  readonly required: boolean;
  // Why the plugin needs it, in up to 200 characters.
  readonly why: string;
  // The name of a list to suggest: the person picks the real one.
  readonly list?: string;
  // The name of a folder to suggest: the person picks the real one.
  readonly folder?: string;
  // A folder Tisty itself knows, in place of `folder` and with nothing to pick: "agents" is the AGENTS folder, on
  // every computer, and never another one someone gives that name.
  readonly root?: "agents";
  // With `network.fetch`, the hosts it asks for, as "api.example.com": no scheme, port or path.
  readonly hosts?: readonly string[];
  readonly event?: "tasks" | "docs" | "links" | "sync";
  // The one type of document it is for, needed there: one of its own, `id/name`, for `ui.sheets`; any other, `diary`
  // included, for `ui.sheets-others`; and any for `docs.private`.
  // `diary` with `docs.write` writes in the diary, and in nothing else.
  readonly kind?: string;
}

// A production library the package carries: each one in its lockfile, never a devDependency.
export interface BundledLibrary {
  readonly name: string;
  readonly version: string;
  readonly license: PluginLicense;
  // Changed by the plugin's own build. Only then may it be one Tisty lends this plugin, which is otherwise declared in `uses`.
  readonly modified?: boolean;
}

// A type of document of the plugin's own. The person decides over its `policy`, which rules nothing until they do.
export interface PluginDocument {
  // The id of the plugin, a slash and a name.
  readonly kind: string;
  // What Settings calls it.
  readonly title?: string;
  // The line that marks a document of this type: `kind`, with that same kind.
  readonly marker: { readonly field: "kind"; readonly value: string };
  // Whose hand makes the first one.
  readonly madeBy: "person" | "agents" | "plugin";
  readonly write: {
    // What an assistant may do in one: write as it likes, or nothing.
    readonly mode: "free" | "none";
    // Whether an assistant may change the words already there. "no" when nothing is written.
    readonly rewrite: "yes" | "no";
    readonly attach: boolean;
  };
  readonly policy?: {
    readonly agents?: "closed" | "ask" | "open";
    readonly share?: "never" | "yes";
    // Whether plugins see them. "own" is for the one that declares the type
    // and those given docs.private for it, and "hidden" for none, not even it.
    readonly plugins?: "hidden" | "own" | "visible";
    // What counts them; each once.
    readonly indices?: readonly ("brain" | "alike" | "review" | "forgotten")[];
    readonly notes?: boolean;
  };
}

// The `manifest.json` of a plugin. One that leaves out a field without a `?` is refused, and so is a field not here.
// The package it comes in is at most 2 MB zipped; a shared library is not in it, so it never counts.
export interface PluginManifest {
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly description: string;
  // What it is filed under in Community: one or two of those `categories` lists in `sdk/rules.json`. Tisty passes over
  // one it does not know.
  readonly categories?: readonly string[];
  // The words it is found by: up to 8, of up to 30 characters each.
  readonly keywords?: readonly string[];
  // What it does, at length: up to 1000 characters of plain text, where "\n" breaks a line.
  readonly about?: string;
  // One of the icons a view takes, beside its name in Settings; without it, that of its first view or option.
  readonly icon?: string;
  readonly author: { readonly name: string; readonly url: string };
  readonly repository: string;
  readonly license: PluginLicense;
  // The first Tisty it runs on, as ">=1.61.0". It never says a last one: every later Tisty with the same major number runs it.
  readonly tisty: string;
  readonly api: string;
  readonly platforms: readonly PluginPlatform[];
  readonly permissions: readonly PluginPermission[];
  readonly contributes: {
    readonly commands?: readonly PluginCommand[];
    readonly views?: readonly PluginView[];
    readonly bars?: readonly PluginBarItem[];
    readonly blocks?: readonly PluginBlock[];
    readonly settings?: readonly PluginSetting[];
    readonly captures?: readonly PluginCapture[];
    readonly sheets?: readonly PluginSheet[];
    readonly create?: readonly PluginCreate[];
    readonly trees?: readonly PluginTree[];
    readonly cards?: readonly PluginCard[];
  };
  // Libraries Tisty lends, as "name@major": `mermaid@13`, and only to a plugin that draws the `mermaid` blocks. Any other
  // carries its own copy, in `bundles`. Its frames load each from `@uses/<name@major>/` beside its own files.
  readonly uses?: readonly string[];
  // What it carries beyond those, which asks for the `libraries.bundled` permission as required.
  readonly bundles?: readonly BundledLibrary[];
  // The files outside Tisty it may ask for: a base, `{home}`, `{wsl}` or one of `{env:CLAUDE_CONFIG_DIR}`, `{env:CODEX_HOME}`,
  // `{env:COPILOT_HOME}`, `{env:DSH_HOME}`, `{env:DSH_AGENTS_HOME}` and `{env:GEMINI_CLI_HOME}`, and then names with `/`.
  // `*` stands for one name and a last `**` for all below, as in `{home}/.claude/skills/**`: only after two names from
  // `{home}`, `{wsl}` or `{env:GEMINI_CLI_HOME}`, or one from the rest. None reaches a file that runs or holds a key.
  readonly linked?: readonly string[];
  // Tisty opens `index.html`, the page out of sight, for a command or an event it hears, and closes it a minute after its
  // last call. One that hears, or has `trees`, opens too with Tisty, and for another language, permission or setting.
  // What it holds only in memory is lost: a timer, a draft it did not save. It never closes with a call unanswered.
  // One with `views` and no commands or `trees` hears only in the view the person has open: to hear with none, say `awake`.
  // With `awake` it opens with Tisty and stays open, and with `share.provider` it always does.
  readonly awake?: boolean;
  readonly theme?: Partial<PluginTheme>;
  // The types of document it declares, which Tisty checks field by field.
  readonly documents?: readonly PluginDocument[];
}

/** @deprecated The name this page had in the API 1.0, kept in every Tisty 1: use DocsListed. */
export type ListOfDocCard = DocsListed;

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

export interface BlockChangedArgs {
  /** What the block would say, not saved yet. */
  readonly source: string;
}

export interface BlockDecidedArgs {
  /** How it ended. */
  readonly answer: BlockAnswer;
  /** What the fence says from now on. */
  readonly source: string;
}

export interface BlockDrawArgs {
  /** Whether it is drawn for a dark page. */
  readonly dark: boolean;
  /** The language its fence is written in. */
  readonly language: string;
  /** What the fence says. */
  readonly source: string;
  /** The room it has across, in pixels. */
  readonly width: number;
}

export type BlockGetArgs = Record<string, never>;

export interface BlockHoldArgs {
  /** What the window holds and has not saved, or null once nothing is left. */
  readonly source: string | null;
}

export interface BlockOpenArgs {
  /**
   * How many times the person pressed the block, when Tisty is to do what it does with its own
   * drawings: one looks at it large, or opens its words in place while the document is written; two
   * open its window. Without it, the window opens.
   */
  readonly clicks?: number;
}

export interface BlockProposeArgs {
  /** What the fence would say. */
  readonly source: string;
}

export interface BlockResizeArgs {
  /** How tall the block is, in pixels. */
  readonly height: number;
}

export interface BlockSetDrawingArgs {
  /** How the block looks now, as an SVG with its size, or null for nothing to look at. */
  readonly svg: string | null;
}

export interface BlockUpdateArgs {
  /** What the fence says from now on. */
  readonly source: string;
}

export interface CardChangedArgs {
  /** The id of the document the card is over. */
  readonly doc: string;
  /** Whether the person is writing in it now. */
  readonly editing: boolean;
  /** Whether the document is locked or archived, so nothing the card asks to write will be. */
  readonly locked: boolean;
  /**
   * Whether Tisty drew rows of its own right above the card, in a box left open below. The card
   * closes that box: its first box goes with no gap above, nor round corners at its top. Left out,
   * there are none.
   */
  readonly rowsAbove?: boolean;
}

export interface CardCopyPathArgs {
  /** What the path is of. */
  readonly kind: CardThing;
  /** The place of the document whose path is copied, as agents.get tells it in path. */
  readonly path: string;
  /**
   * With the kind place, and only with it: the place, as places.list names it. Then path is the
   * file or the folder in it, by its path from the place, with /, or a dot for the place itself.
   * The plugin has to be allowed to read there, or to bring in from there: one that may not is told
   * the same as when nothing is there.
   */
  readonly place?: string;
}

export interface CardOpenMenuArgs {
  /** What the menu is of. */
  readonly kind: CardThing;
  /** The place of the document the menu is of, as agents.get tells it in path. */
  readonly path: string;
  /** How far from the left of the page it opens, in pixels, such as where the button pressed is. */
  readonly x: number;
  /** How far from the top of the page it opens, in pixels. */
  readonly y: number;
  /**
   * With the kind place, and only with it: the place, as places.list names it. Then path is the
   * file or the folder in it, by its path from the place, with /, or a dot for the place itself.
   * The plugin has to be allowed to read there, or to bring in from there: one that may not is told
   * the same as when nothing is there.
   */
  readonly place?: string;
}

export interface CardResizeArgs {
  /**
   * How tall what the card says is, in pixels. With 0 it takes no room, as when it has nothing to
   * say.
   */
  readonly height: number;
}

export interface CardSetEditingArgs {
  /** Whether the person writes in the document, or only reads it. */
  readonly on: boolean;
}

export interface CommandRunArgs {
  /** The id of the command, as the manifest names it. */
  readonly command: string;
  /**
   * The id of the assistant whose folder it was run on, as agents.setSync takes it. It comes only
   * from an option whose when says assistant in agents.
   */
  readonly agent?: string;
  /** The value of the option the person took in the + of a section of tree.show. */
  readonly choice?: string;
  /**
   * The id of the document it was run on, or of the one the person was reading when they chose it
   * in the palette. It comes only when the plugin may read it.
   */
  readonly doc?: string;
  /** The id of the folder it was run on. It comes only when the plugin may read it. */
  readonly folder?: string;
  /**
   * How many pixels in from the left edge of the page its button lies. It comes only to the window
   * of a block, for a button that opens a menu.
   */
  readonly left?: number;
  /** The id of the list it was run on. It comes only when the plugin may read it. */
  readonly list?: string;
  /** The id of the task it was run on. It comes only when the plugin may read it. */
  readonly task?: string;
  /**
   * The folder it was run on, or the one that holds the document it was run on, as docs.listFolders
   * tells it now. It comes only when the plugin may read it.
   */
  readonly under?: FolderUnder;
  /** The id of the plugin's own view, when it was run on that entry of the sidebar. */
  readonly view?: string;
}

export interface FolderChangedArgs {
  /** The id of the folder the page is of, or null while it is not made yet. */
  readonly folder: string | null;
  /**
   * What to open at: the id the plugin asked the page to open at, one of those its manifest
   * declares in opens. It comes once, and it is null when nothing was asked for.
   */
  readonly open: string | null;
}

export interface LookChangedArgs {
  /** Behind a block at the side. It may let what is under it show. No theme sets it. */
  readonly block: string;
  /**
   * Whether it is dark. The frame wears that color scheme: a page that wears it too shows what is
   * behind it, and one that names none is given a white ground in the dark.
   */
  readonly dark: boolean;
  /** The colors a folder or a list can wear. */
  readonly hues: Hues;
  /** The language Tisty speaks: en, es or fr. */
  readonly language: string;
  /** The shadow of what floats, as CSS writes it. */
  readonly lift: string;
  /** The words written over the accent. No theme sets it. */
  readonly onAccent: string;
  /** The shadow of what rests on the page, as CSS writes it. */
  readonly shade: string;
  /** The colors Tisty wears now. */
  readonly theme: Theme;
  /** The color of what is late. */
  readonly urgent: string;
  /**
   * How large the words around the page are, in pixels: those of its document for a block, those of
   * the window for any other page.
   */
  readonly size?: number;
}

export interface SheetChangedArgs {
  /** The id of the document. */
  readonly doc: string;
  /** The title of the document it is a page of, or null when it is of none the plugin reads. */
  readonly pageOfTitle: string | null;
  /** Its title, or null when it has none. */
  readonly title: string | null;
  /** Today, as the person's computer has it, such as 2026-10-04. */
  readonly today: string;
  /** Whether the plugin may write in it now. */
  readonly writable: boolean;
  /**
   * The day of the entry the person would write now. It comes only on the page of this month of a
   * document of the type of Tisty written by days, and docs.listEntries gives it with that date
   * once it is written. Left out on any other page, and in a type of a plugin.
   */
  readonly current?: string;
  /** The document it is a page of. Left out when it is of none the plugin reads. */
  readonly parent?: SheetParent;
}

export interface SheetHoldArgs {
  /** The whole text as the plugin would write it, or null once nothing is left. */
  readonly text: string | null;
}

export interface TreeShowArgs {
  /** The whole tree, every time: what the last call said and this one does not is gone. */
  readonly rows: readonly TreeRow[];
  /** The id of the tree in the manifest. */
  readonly tree: string;
  /**
   * The id of the folder the rows go in, for a tree whose root is chosen, and only for one: a
   * folder the person has the plugin show, and that it may read.
   */
  readonly folder?: string;
}

export type UiCopyArgs =
  | {
      /** The id of a task the plugin reads, to copy its link. */
      readonly task: string;
      readonly doc?: never;
      readonly text?: never;
      readonly png?: never;
    }
  | {
      /** The id of a document the plugin reads, to copy its link. */
      readonly doc: string;
      readonly task?: never;
      readonly text?: never;
      readonly png?: never;
    }
  | {
      /** Words to copy as plain text, never as HTML and without control characters. */
      readonly text: string;
      readonly task?: never;
      readonly doc?: never;
      readonly png?: never;
    }
  | {
      /** One SVG that says its size, which Tisty paints and copies as a PNG image. */
      readonly png: string;
      readonly task?: never;
      readonly doc?: never;
      readonly text?: never;
    };

export type UiLeaveArgs = Record<string, never>;

export interface UiOpenArgs {
  /** What to open. */
  readonly kind: OpenKind;
  /**
   * Whether the view stands beside what the person has open instead of in its place. It stays while
   * they go from one thing to another, and view.changed tells it which. One at a time: another
   * takes its place, and the person closes it. Only for a view, and for a plugin that asks for 1.1
   * in api.
   */
  readonly beside?: boolean;
  /**
   * The id of the task, of the document, also for its earlier versions, or of the file, as Tisty
   * gives it, or the name of the tag without its #. For page, one of the ids in opens of the
   * manifest, and it may be left out. For view, one of the ids in views of the manifest. Settings
   * takes none.
   */
  readonly id?: string;
  /** Whether to open the folder that holds the file instead of the file. Only for a file. */
  readonly inFolder?: boolean;
  /**
   * A page of the settings of Tisty instead of the plugin's own window. Only for settings, and
   * under the same rule of the click.
   */
  readonly section?: SettingsSection;
}

export interface UiSaveArgs {
  /** What kind of file it is, which is also its ending. */
  readonly kind: SaveKind;
  /**
   * The file as the plugin made it, in base64. Left out, text says it. A gif, a webp and a zip only
   * come so.
   */
  readonly bytes?: string;
  /**
   * The name the dialog comes up with, without its ending. Without it, the title of the document
   * the block is in and its order there, or the plugin's own name in a view.
   */
  readonly name?: string;
  /**
   * What the file says, as sheets of cells, for Tisty to write. An xlsx only comes so, and nothing
   * else does.
   */
  readonly table?: Table;
  /**
   * What the file says. For a png, a jpg or an svg, one SVG that says its size. Left out, bytes
   * says it.
   */
  readonly text?: string;
}

export interface UiSetItemsArgs {
  /** The entries that change, each named once. All of them change, or none. */
  readonly items: readonly ItemChange[];
}

export interface ViewChangedArgs {
  /**
   * The task or the document the person has open now, named as links.getCard takes it. It is left
   * out when nothing is open and when the plugin may not read what is, and it does not say which.
   */
  readonly near?: string;
}

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.

/** How a proposal of a block ended. */
export type BlockAnswer =
  /** The person said yes and it was written. */
  | "done"
  /** The person said no. */
  | "declined"
  /** The person said yes and it could not be written. Tisty told them why. */
  | "failed";

/** A block, as its document says it. */
export interface BlockSaid {
  /** The language its fence is written in. */
  readonly language: string;
  /** What the fence says. */
  readonly source: string;
  /**
   * Only in the block's own window: whether the plugin writes nothing here by itself, as in a page
   * of an agent's document. Then block.update is refused, and block.propose shows the change to the
   * person.
   */
  readonly asks?: boolean | null;
  /**
   * Only on a page of a document: whether the block has a window of its own that can be opened from
   * here.
   */
  readonly opens?: boolean | null;
}

/** What a card points at. */
export type CardThing =
  /** One place of a document of Agents, by the path agents.get tells it in. */
  | "agent-place"
  /** What is in a place outside Tisty the person chose for the plugin. */
  | "place";

/** How a command that opened a menu ended. */
export interface CommandDone {
  /**
   * Whether the keys go back to the button that opened the menu. Tisty reads it only in the window
   * of a block, for a button of its bar that opens one.
   */
  readonly back?: boolean | null;
}

/** A block as a drawing, for where no page runs. */
export interface Drawing {
  /**
   * One SVG that says its size in a viewBox or in pixels, with nothing it needs from outside. The
   * root's own style is dropped.
   */
  readonly svg: string;
  /**
   * The room its block leaves above it in the document, in pixels, so the picture stands where the
   * block draws it. Paper and the web leave none.
   */
  readonly above?: number | null;
  /**
   * How wide it is in the letters of the page around it, as CSS counts an em, so its words match
   * the page's on paper and on the web. One that says it may run over several sheets.
   */
  readonly letters?: number | null;
  /**
   * Whether it is read at once, as a chart is: a web page then fits it to a narrower room, and
   * scrolls across any other.
   */
  readonly whole?: boolean | null;
}

/** What a folder is, for a command run on it or on what it holds. */
export interface FolderUnder {
  /** The name of its colour, or null. */
  readonly color: string | null;
  /** The name of its icon, or null. */
  readonly icon: string | null;
  /** The id of the folder. */
  readonly id: string;
  /** Its name, as the person sees it. */
  readonly name: string;
  /** The id of the folder it is in, or null: it is in none, or in one out of reach. */
  readonly parent: string | null;
  /** Whether the person has the plugin show this very folder. What is under it goes with it. */
  readonly shown: boolean;
}

/** The colors a folder or a list can wear, each as CSS writes it. */
export interface Hues {
  readonly amber: string;
  readonly blue: string;
  readonly brown: string;
  /** One no folder nor list can be given, and any plugin may draw with, since 1.1. */
  readonly coral: string;
  readonly gray: string;
  readonly green: string;
  readonly indigo: string;
  readonly orange: string;
  readonly pink: string;
  readonly purple: string;
  readonly red: string;
  readonly teal: string;
}

/** What changes of one of the plugin's own entries. What is left out stays as it was. */
export interface ItemChange {
  /** Its id in the manifest; for a row, the kind of its sheet. */
  readonly id: string;
  /**
   * view for its entry in the sidebar, bar for its option in a menu or its button in a block's
   * window, row for the entry a type of document has in the sidebar.
   */
  readonly kind: ItemKind;
  /**
   * Whether the option is marked as on. Only for a bar. Words with no command show only while they
   * are.
   */
  readonly active?: boolean;
  /** The number beside it, up to 9,999. 0 or null shows none. */
  readonly count?: number | null;
  /**
   * What the number says, on one line, for who rests the pointer on it or hears the entry read: 3
   * ideas wait to be sorted. Only for a view or a row, and only while it shows a number. null takes
   * it away.
   */
  readonly countLabel?: string | null;
  /**
   * Whether the option stays in its place and only says the reason the manifest gives. Only for a
   * bar that declares a reason.
   */
  readonly disabled?: boolean;
  /** Whether it is out of sight. The person can hide it too, and theirs wins. */
  readonly hidden?: boolean;
}

/**
 * Where the plugin declares it: contributes.views, contributes.bars or the row of
 * contributes.sheets.
 */
export type ItemKind = "view" | "bar" | "row";

/** What Tisty opens. */
export type OpenKind =
  /** A task. */
  | "task"
  /** A document. */
  | "doc"
  /** What carries a tag. */
  | "tag"
  /** A file, in the program that opens it on this computer. */
  | "file"
  /**
   * The earlier versions of a document the plugin reads, beside the document. They open once for a
   * click or a key in the frame that asks, within a second, or once for a command the person ran
   * while it runs.
   */
  | "history"
  /**
   * The plugin's own window where the person sets it up, and never another plugin's. It opens once
   * for a click or a key in the frame that asks, within a second, or once for a command they ran
   * while it runs; otherwise nothing opens.
   */
  | "settings"
  /**
   * The page of the folder the plugin keeps, at one of the ids its manifest declares in opens when
   * one is said. Nothing opens while another plugin shows that folder.
   */
  | "page"
  /**
   * One of the plugin's own views, and never another plugin's. It opens once for a click or a key
   * in the frame that asks, within a second, or once for a command the person ran while it runs;
   * otherwise nothing opens.
   */
  | "view";

/** The kinds of file a plugin may save: none that a system runs. */
export type SaveKind =
  /** An image: painted from an SVG, or as it is in bytes. */
  | "png"
  /** An image on white: painted from an SVG, or as it is in bytes. */
  | "jpg"
  /** A drawing, without what it could run or fetch. */
  | "svg"
  /** A table, with its columns apart by commas. */
  | "csv"
  /** Words alone. */
  | "txt"
  /** Words in Markdown. */
  | "md"
  /** An image, in bytes. */
  | "gif"
  /** An image, in bytes. */
  | "webp"
  /** Data, well formed. */
  | "json"
  /** A calendar. */
  | "ics"
  /** An outline, as the readers of feeds share. */
  | "opml"
  /**
   * A page. One that runs anything or brings anything from outside is refused: its images and fonts
   * go inside it. A link the person follows stays, and a form sends nothing.
   */
  | "html"
  /**
   * Several files, in bytes. Tisty looks into each one, and refuses it whole for one that could run
   * or that it does not know, an svg or another zip among them. A page in it is as one alone: each
   * carries its own style and images inside it, and shows no other file of the zip.
   */
  | "zip"
  /** A workbook, which Tisty writes from a table. */
  | "xlsx";

/** A page of the settings of Tisty. */
export type SettingsSection =
  /** What Tisty writes for the agents of this computer, and in whose folders. */
  | "agents"
  /** How Tisty looks, and its language. Since 1.1. */
  | "window"
  /** When and how Tisty tells the person of something. Since 1.1. */
  | "notices"
  /** How documents are written and signed. Since 1.1. */
  | "writing"
  /** What Tisty keeps on this computer, and how much it weighs. Since 1.1. */
  | "storage";

/**
 * What is saved, as sheets of cells: up to 100,000 of them and 500 different formats, counting
 * every sheet.
 */
export interface Table {
  /** In order: at least one, and up to 50. */
  readonly sheets: readonly TableSheet[];
}

/** Where the content of a cell stands. */
export type TableAlign = "start" | "center" | "end";

/** A cell with more than its value. */
export interface TableCell {
  /**
   * A day, as 2026-12-30, or a time of one, as 2026-12-30T18:30, from March 1900. It takes the
   * place of value, and is shown as the computer writes them.
   */
  readonly date?: string;
  /** How it looks. */
  readonly format?: TableFormat;
  /**
   * Where the cell leads when the person follows it: http, https or mailto, with no name of a user.
   * Tisty says the address over it, and in it when there is no value or it is blank.
   */
  readonly link?: string;
  /** Words, a number, or yes or no. Words are always words, whatever they begin with. */
  readonly value?: string | number | boolean;
}

/** How a column looks. */
export interface TableColumn {
  /** How wide it is, in figures of the letter of the table. Left out, as wide as any. */
  readonly width?: number;
}

/** What a number counts. */
export type TableCounts =
  /** Nothing but itself. */
  | "plain"
  /** Parts of a whole. A half is written 50 %. */
  | "percent"
  /** Money, with the letters of which. */
  | "money";

/** How a cell looks. */
export interface TableFormat {
  /** Where it stands. Left out, words at the start and numbers at the end. */
  readonly align?: TableAlign;
  /** Behind them, as #1a2b3c. */
  readonly background?: string;
  /** In bold. */
  readonly bold?: boolean;
  /** A thin line all around. */
  readonly border?: boolean;
  /** Of the words, as #1a2b3c. */
  readonly color?: string;
  /** In italics. */
  readonly italic?: boolean;
  /** How a number is written. A date has its own way and takes none. */
  readonly number?: TableNumber;
  /** Whether it goes on in another line when it does not fit, and shows the lines it has. */
  readonly wrap?: boolean;
}

/** The first rows and columns of a sheet, which stay in sight. */
export interface TableFrozen {
  /** How many columns. */
  readonly columns?: number;
  /** How many rows. */
  readonly rows?: number;
}

/** Several cells shown as one. */
export interface TableMerged {
  /** The first column, counted from 0. */
  readonly column: number;
  /** How many columns. */
  readonly columns: number;
  /** The first row, counted from 0. */
  readonly row: number;
  /** How many rows. */
  readonly rows: number;
}

/** How a number is written. */
export interface TableNumber {
  /** What it counts. */
  readonly as: TableCounts;
  /** The three letters of the money, as EUR. Only with money, which needs it. */
  readonly currency?: string;
  /**
   * How many figures after the point. Left out, those a plain number has, none in a percent and two
   * in money.
   */
  readonly decimals?: number;
  /** Whether the thousands are set apart. Money always sets them apart. */
  readonly grouped?: boolean;
}

/** One sheet of a table. */
export interface TableSheet {
  /**
   * What its tab says: up to 31 characters, none of []:*?/\ and no apostrophe at an end. No two
   * sheets of a table have the same, whatever the case.
   */
  readonly name: string;
  /** From the top, each with its cells from the first column. A null leaves a cell empty. */
  readonly rows: readonly (readonly (string | number | boolean | null | TableCell)[])[];
  /** How the columns look, from the first. */
  readonly columns?: readonly TableColumn[];
  /** What stays in sight as the rest moves. */
  readonly frozen?: TableFrozen;
  /**
   * Cells shown as one, with what the first says. They do not cross, and the others say nothing.
   */
  readonly merged?: readonly TableMerged[];
}

/** The colors Tisty wears now, each as CSS writes it. */
export interface Theme {
  /** What can be pressed, and what is chosen. */
  readonly accent: string;
  /** Behind what is chosen. */
  readonly "accent-soft": string;
  /** Behind what is pressed. */
  readonly active: string;
  /** Behind everything. */
  readonly bg: string;
  /** Behind the sheet of a document. */
  readonly desk: string;
  /** Words that are barely there. */
  readonly faint: string;
  /** The thinnest line. */
  readonly hair: string;
  /** Behind what the pointer is over. */
  readonly hover: string;
  /** The words. */
  readonly ink: string;
  /** A line between two things. */
  readonly line: string;
  /** A panel that floats over the page. */
  readonly panel: string;
  /** The bar at the side. */
  readonly rail: string;
  /** The sheet of a document. */
  readonly sheet: string;
  /** Words that matter less. */
  readonly soft: string;
}

/** The + of a section, which runs one of the plugin's commands. */
export interface TreeAdd {
  /** The id of an action of the tree in the manifest. */
  readonly action: string;
  /** What the menu of the + offers, each value once. With one, the + takes it with no menu. */
  readonly choices?: readonly TreeChoice[];
}

/** One of the options the + of a section offers. */
export interface TreeChoice {
  /** What the person reads. */
  readonly name: string;
  /** What the command gets as choice. */
  readonly value: string;
}

/** The few words at the right of a document. */
export interface TreeNote {
  /** The id of a note of the tree in the manifest. */
  readonly id: string;
  /** What goes where the note says {name}: there when it says it, and only then. */
  readonly name?: string;
}

/** The few words at the right of each document of a row. */
export interface TreeNoteOf {
  /** The id of a note of the tree in the manifest. */
  readonly id: string;
  /**
   * The part or the field that says what goes where the note says {name}: there when it says it,
   * and only then. One that says nothing has no note.
   */
  readonly from?: string;
}

/**
 * A row of the sidebar, drawn by Tisty: a section, a folder, a group of documents under a name, a
 * document, or an action.
 */
export type TreeRow =
  | {
      /** The id of a section of the tree in the manifest, once in each place. */
      readonly id: string;
      readonly kind: "section";
      /** What it holds. */
      readonly rows: readonly TreeRow[];
      /** The + beside it. */
      readonly add?: TreeAdd;
      readonly name?: never;
      readonly note?: never;
      readonly icon?: never;
      readonly state?: never;
      readonly by?: never;
      readonly first?: never;
      readonly names?: never;
      readonly sort?: never;
      readonly where?: never;
    }
  | {
      /** The id of a folder under the root, once in the whole tree. */
      readonly id: string;
      readonly kind: "folder";
      /** What it holds. Whatever else is in it goes after, drawn as Tisty would. */
      readonly rows: readonly TreeRow[];
      readonly add?: never;
      readonly name?: never;
      readonly note?: never;
      readonly icon?: never;
      readonly state?: never;
      readonly by?: never;
      readonly first?: never;
      readonly names?: never;
      readonly sort?: never;
      readonly where?: never;
    }
  | {
      readonly kind: "group";
      /**
       * What it gathers, in the plugin's own words, on one line. Over the files kept with one
       * document it folds.
       */
      readonly name: string;
      /** What goes under it. */
      readonly rows: readonly TreeRow[];
      /**
       * The few words at its right, over the files kept with one document: without them, how many
       * there are.
       */
      readonly note?: TreeNote;
      readonly add?: never;
      readonly id?: never;
      readonly icon?: never;
      readonly state?: never;
      readonly by?: never;
      readonly first?: never;
      readonly names?: never;
      readonly sort?: never;
      readonly where?: never;
    }
  | {
      /**
       * The id of a document under the root, once in the whole tree. Its name, its menu and what
       * opens it are Tisty's.
       */
      readonly id: string;
      readonly kind: "doc";
      /** One of the icons the manifest may name, in place of the one Tisty gives it. */
      readonly icon?: string;
      /** The few words at its right. */
      readonly note?: TreeNote;
      /**
       * The id of a state of the tree in the manifest. Once the document changes, Tisty shows it as
       * not confirmed until the tree is said again.
       */
      readonly state?: string;
      readonly add?: never;
      readonly rows?: never;
      readonly name?: never;
      readonly by?: never;
      readonly first?: never;
      readonly names?: never;
      readonly sort?: never;
      readonly where?: never;
    }
  /**
   * The documents that meet a filter, which Tisty looks for again each time one changes, also with
   * every page of the plugin closed. Up to 50 rows of a tree may ask.
   */
  | {
      readonly kind: "docs";
      /**
       * Which ones, among those of the folder that the plugin may read. A page of a document is no
       * row, so parent is refused. With head, the one it tells goes before the others of its group.
       */
      readonly where: Filter;
      /**
       * The parts or the fields that say what goes together, up to 3. They make one group and not
       * one inside another, called what the last one says. Left out, they go one after another. A
       * document that lacks one is in no group, and goes after the rows as any other. With head, a
       * group of one is only its document.
       */
      readonly by?: readonly string[];
      /** What goes first among what by says. The others go by their names. */
      readonly first?: readonly string[];
      /** One of the icons the manifest may name, in place of the one Tisty gives each. */
      readonly icon?: string;
      /** How to say what a part or a field says, by what it says. Left out, as it is said. */
      readonly names?: Readonly<Record<string, string>>;
      /** The few words at the right of each. */
      readonly note?: TreeNoteOf;
      /** How they go in their group. */
      readonly sort?: TreeSort;
      /**
       * The part or the field that says how each stands, with the id of a state of the tree in the
       * manifest. Any other word is none.
       */
      readonly state?: string;
      readonly add?: never;
      readonly id?: never;
      readonly rows?: never;
      readonly name?: never;
    }
  | {
      /**
       * The id of an action of the tree in the manifest. The row says its title and runs its
       * command. It shows only while the plugin has ui.commands.
       */
      readonly id: string;
      readonly kind: "action";
      /** The few words at its right. */
      readonly note?: TreeNote;
      /** The id of a state of the tree in the manifest. */
      readonly state?: string;
      readonly add?: never;
      readonly rows?: never;
      readonly name?: never;
      readonly icon?: never;
      readonly by?: never;
      readonly first?: never;
      readonly names?: never;
      readonly sort?: never;
      readonly where?: never;
    };

/** What documents go by, once they meet the filter of a row. */
export type TreeSort =
  /** As the person has them. */
  | "order"
  /** By their titles. */
  | "title"
  /** The last changed first. */
  | "changed"
  /** The last made first. */
  | "made";

// Written by scripts/plugin-kit.mjs from what crates/tisty-plugin/src/calls declares: do not edit.
/**
 * What comes with something that is not here: what Tisty lacks, or when a plugin can share again.
 */
export interface AbsentData {
  /** What Tisty lacks, when it is Tisty that refuses. */
  readonly lacks?: Lacks;
  /** The instant to try again, as 2026-12-21T18:08:00Z, when it is the plugin that refuses. */
  readonly untilAt?: string;
}

/** How what Tisty asked the person ended. */
export type Answer =
  /** The person said yes, and it was done. */
  | "done"
  /** The person said no, which is no error. */
  | "declined"
  /** The person said yes, and it could not be done. Tisty has already told them why. */
  | "failed";

/** How a question to the person ended. */
export interface Answered {
  /**
   * Done when they said yes and it was done, declined when they said no, and failed when they said
   * yes and it could not be done.
   */
  readonly answer: Answer;
}

/** Whether it can still be given. */
export type Ask =
  /** Tisty can still ask for it. A gesture, the person gives by pressing something. */
  | "now"
  /** It was said no to, and changes only in Tisty's settings or in the system's own. */
  | "settings"
  /** Nothing the person is asked would give it. */
  | "never";

/** What became of a task or a document, by how it stood and how it stands. */
export type Became =
  /** A task or a document the plugin may read is there now. */
  | "created"
  /** Something of it changed: read it again. */
  | "changed"
  /** It was closed as done. */
  | "closed"
  /** It is open again. */
  | "reopened"
  /** It was deleted, hidden or dropped, or left what the plugin may read; never which. */
  | "removed";

/** Words that may be cut. */
export interface Body {
  /** Whether there was more than fits. */
  readonly cut: boolean;
  /** The words, up to 200,000 characters. */
  readonly text: string;
}

/** Whose yes is missing. */
export type By =
  /** The person did not give the plugin this permission. */
  | "person"
  /** The system does not let Tisty through. */
  | "system"
  /** This system has no such thing. */
  | "nowhere";

/** How a round of sync ended. */
export type Carried =
  /** What another computer wrote arrived. */
  | "came"
  /** What this one wrote went out. */
  | "sent"
  /** Both. */
  | "both"
  /** There was nothing to carry. */
  | "same"
  /** A round was under way already, so this one did not set out. */
  | "busy"
  /** This computer syncs through nothing. */
  | "off"
  /**
   * Tisty does not sync right now: it is paused or offline, a choice or a limit waits, or the round
   * could not finish.
   */
  | "held";

/** Why what a call names does not admit it. */
export type Cause =
  /** Its text holds a password or a key Tisty knows. */
  | "secret"
  /** A link lies on the way to the file. */
  | "link"
  /** The file is not UTF-8 text. */
  | "not-text"
  /**
   * By what it is, or as it stands, it does not take it. Of a file outside Tisty that the plugin
   * may not read, nothing else is told.
   */
  | "change"
  /**
   * The person has saved no secret there, or saved it for another host. Tell them, and offer to
   * open the plugin's settings.
   */
  | "unset";

/** What comes with a call Tisty finds unfit. */
export interface CauseData {
  /** Which of them it is. */
  readonly cause: Cause;
}

/** What comes with a write on a document that says something else by now. */
export interface ChangedData {
  /** Names what the document says now. */
  readonly print: string;
}

/** An alarm of the plugin. */
export interface ClockAlarm {
  /** Which one, as clock.set named it. */
  readonly alarm: string;
  /** How often it wakes the plugin, or null for once. */
  readonly every: ClockEvery | null;
  /** When it wakes it next, in the person's own time, as 2026-12-21T09:30. Null while it is off. */
  readonly next: string | null;
  /** Whether the person turned it off in Settings. Only they turn it on again. */
  readonly off: boolean;
}

/** How often to wake. */
export interface ClockEvery {
  /** How many of them go by each time. */
  readonly count: number;
  /** Of what. */
  readonly unit: ClockUnit;
}

/** A length of time. */
export type ClockUnit =
  /** A minute. */
  | "minute"
  /** An hour. */
  | "hour"
  /** A day, whatever the clocks do that night. */
  | "day"
  /** A week. */
  | "week"
  /** A month. One with no such day takes its last. */
  | "month";

/** When to wake. */
export interface ClockWhen {
  /** When, in the person's own time, as 2026-12-21T09:30. A day alone is its first minute. */
  readonly at: string;
  /** How often from then on. Left out, once. */
  readonly every?: ClockEvery;
}

/** How a header says whose computer its document is for. */
export interface ComputerMark {
  /** How it says it, with {computer} where it names the computer, as on-{computer}. */
  readonly as: string;
  /** The field that says it. */
  readonly field: string;
}

/** Whose computer a folder is for. */
export type ComputerOf =
  /** This one. */
  | "this"
  /** None in particular. */
  | "everyone";

/** Whether a name was let go. */
export interface Deleted {
  /** False when there was nothing under that name. */
  readonly deleted: boolean;
}

/** A program the plugin asked about. */
export interface DeviceProgram {
  /** Whether it is on this computer. */
  readonly found: boolean;
  /** Its name, as the plugin said it. */
  readonly name: string;
}

/** What a plugin may hear of. */
export type EventKind =
  /** Tasks, their steps, notes and records, and the lists. */
  | "tasks"
  /** Documents and folders. */
  | "docs"
  /** What links what. */
  | "links"
  /**
   * A round of the sync brought something, or the person let AI assistants in Tisty or shut them
   * out, as doorOpen tells in agents.check.
   */
  | "sync"
  /** What mirror.list answers the plugin. Since 1.1. */
  | "mirrors"
  /** What reviews.list answers the plugin. Since 1.1. */
  | "reviews";

/** What a header says, by the name of each field, as docs.setFields takes it. */
export type FieldsRead = Readonly<Record<string, string | number | boolean | readonly string[]>>;

/** Which documents: those that meet all of what it says. */
export interface Filter {
  /**
   * What else a field may say, by its name, beside what fields asks of it: words or patterns, up to
   * 20, or none. A document where it says anything else is held, neither in nor out, as a later
   * version may write what this one does not know. So is one where it says two things that fit what
   * fields or marked ask of it.
   */
  readonly beside?: Readonly<Record<string, readonly string[]>>;
  /** Whose computer its folder is for, any of these. Left out, any computer. */
  readonly computers?: readonly ComputerOf[];
  /**
   * What its fields say, each the very same words or words with named parts, as {who}/notes/{name}.
   * A part takes no /, and only the last one, as {name...}, takes the rest. Several are any of
   * them, with the same parts.
   */
  readonly fields?: Readonly<Record<string, string | readonly string[]>>;
  /** The id of a folder, for what is in it and in those below it. */
  readonly folder?: string;
  /**
   * The fields that tell which document goes before the others of its group in a tree. It leaves
   * none out, and changes nothing in docs.list, docs.search or links.getNetwork.
   */
  readonly head?: Readonly<Record<string, string | readonly string[]>>;
  /**
   * Any of these types: one of Tisty, one that a plugin writes, or doc for what docs.get tells doc
   * as its kind: a document of none, or of a type only other plugins write.
   */
  readonly kinds?: readonly string[];
  /** Whether only those first kept in Tisty on this computer, wherever they are now. */
  readonly madeHere?: boolean;
  /**
   * What in its header also says whose computer it is for. One that has that field goes only where
   * its folder says the same computer, or none when the field names none. One without it goes as
   * its folder. It counts only with computers.
   */
  readonly marked?: ComputerMark;
  /** The id of a document, for its pages. */
  readonly parent?: string;
  /** The tags it wears, all of them, without #. */
  readonly tags?: readonly string[];
}

/** What a plugin tells when a limit keeps it from sharing. */
export interface FullData {
  /** Which limit it is. */
  readonly kind: FullKind;
  /** The instant to try again, as 2026-12-21T18:08:00Z. */
  readonly untilAt?: string;
}

/** Which limit was reached. */
export type FullKind =
  /** What the person may share in a while. */
  | "quota"
  /** What the service holds. */
  | "full";

/** A path from where it starts, with /. It goes neither up nor elsewhere. */
export type Inside = string;

/** What comes with an invalid call. */
export interface InvalidData {
  /** The argument that is missing, unknown, or not what the method takes. */
  readonly field: string;
}

/** Whether a call would go through. */
export interface Lacking {
  /**
   * Whether the person lets AI assistants in Tisty: never which ones, nor how they are set. Null
   * when the plugin may not know, as it holds none of docs.read, docs.private, activity.read and
   * agents.read.
   */
  readonly assistants: boolean | null;
  /** What the call would lack now, or null when nothing. */
  readonly lacks: Lacks | null;
}

/** What a refused call lacks. Tisty asks for it, never the plugin. */
export interface Lacks {
  /** Whether it can still be given. */
  readonly ask: Ask;
  /** Whose yes is missing. */
  readonly by: By;
  /**
   * The permission as the manifest names it or one of four others: hosts, a site the person did not
   * approve for the plugin; gesture, a click or a key of the person or a command they ran, right
   * before the call; folders, the files outside Tisty the system keeps to the person; and
   * notifications, the notices of Tisty, turned off by the system or by the person.
   */
  readonly permission: string;
}

/** What comes with a call refused for something it lacks. */
export interface LacksData {
  /** What it lacks. */
  readonly lacks: Lacks;
}

/** What a plugin tells when it cannot share for now. */
export interface LaterData {
  /** The instant to try again, as 2026-12-21T18:08:00Z. */
  readonly untilAt?: string;
}

/** How one file of a question ended. */
export type LinkedAnswer =
  /** It was done, or a file the plugin wrote already says so. */
  | "done"
  /** The person said no, or left this one out. */
  | "declined"
  /** The person said yes, but the file or its document had moved while they looked. */
  | "changed"
  /** It could not be written, or not even be asked for. */
  | "failed"
  /**
   * It was not asked for: the document may not go there or holds a password or a key Tisty knows,
   * the plugin never wrote the file it would take away or settle, or something is wrong with the
   * file there, without saying what. Among others, also a file past the limit
   * eachFileTogetherBytes, 256 KB, which may still be asked for alone.
   */
  | "unfit"
  /**
   * It was not asked for: its document or copy is too large, or does not fit in the limit
   * togetherBytes, 4 MB, with those before it. The ones that fit are still asked for, and one left
   * out for that may be asked for alone.
   */
  | "too-big"
  /**
   * It was not asked for: the document or the copy is not there, or is out of the plugin's reach.
   */
  | "missing"
  /** It was not asked for: the system does not let Tisty through. */
  | "barred"
  /** It was not asked for: the plugin lacks the permission for what it would do there. */
  | "denied";

/** The names of files the plugin may use from now on. */
export interface LinkedApproved {
  /**
   * Failed when they said yes and Tisty could not keep it. Declined when the person said no to the
   * question, now or before, and also with nobody asked, when none is approved and none is left to
   * ask for: this computer may have no such place.
   */
  readonly answer: Answer;
  /** The approved ones, each as the manifest gives it. */
  readonly approved: readonly string[];
}

/** A copy Tisty kept of a file before it wrote over it. */
export interface LinkedBackup {
  /** How many bytes it holds. */
  readonly bytes: number;
  /** Its number, to put it back with linked.resolve. */
  readonly copy: number;
  /** Whether it is kept for good. */
  readonly pinned: boolean;
  /** When it was kept, or null when that is not known. */
  readonly savedAt: string | null;
}

/** How the files of a question ended. */
export interface LinkedChanged {
  /** How they ended, taken together. */
  readonly answer: LinkedOutcome;
  /** Each file, in the order the call gave them. */
  readonly items: readonly LinkedEnded[];
}

/** What to do with a file outside Tisty. */
export type LinkedDo =
  /** Writes the words of a document there. */
  | "write"
  /** Takes away a file the plugin wrote. */
  | "delete";

/** How one file ended. */
export interface LinkedEnded {
  /** How it ended. */
  readonly answer: LinkedAnswer;
  /** The file, as the call named it. */
  readonly path: string;
}

/** A file outside Tisty the person approved on this computer. */
export interface LinkedFile {
  /** How many bytes it holds. */
  readonly bytes: number;
  /** The file, from the base its name starts at. Never where it is on the disk. */
  readonly path: string;
}

/** Which side of a file that moved outside is kept. */
export type LinkedKeep =
  /** What the file says now goes into its document, which docs.write must reach. */
  | "file"
  /** One of the copies kept of it goes back over the file. */
  | "copy"
  /** The file is left as it is, and Tisty forgets the plugin wrote it. There is nothing to ask. */
  | "neither";

/** The files outside Tisty the plugin may read. */
export interface LinkedList {
  /** The files, by name. */
  readonly items: readonly LinkedFile[];
  /** Whether there are more than the ones it goes through. */
  readonly more: boolean;
  /**
   * The approved names the system keeps from Tisty, whole or in part: what they hold is missing
   * from items. It comes only when there is one.
   */
  readonly barred?: readonly string[];
}

/** One file to settle. */
export interface LinkedMove {
  /** Which side is kept. */
  readonly keep: LinkedKeep;
  /** The file, under a name the person approved. */
  readonly path: string;
  /**
   * The number of the copy, as linked.check tells it. Only to put one back, and then it is needed.
   */
  readonly copy?: number;
}

/** How the files of a question ended, taken together. */
export type LinkedOutcome =
  /** At least one of them was done. */
  | "done"
  /** None was done, and the person said no to at least one. */
  | "declined"
  /** None was done, and the person said no to none: each item tells why. */
  | "failed";

/** Where a file stands against what Tisty last wrote there for the plugin. */
export type LinkedState =
  /** The plugin never wrote it, whether or not there is one on the disk. */
  | {
      readonly kind: "unwritten";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** It says what its document says. */
  | {
      readonly kind: "synced";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** Its document changed, and the file has not been written since. */
  | {
      readonly kind: "pending";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The file and its document both changed. */
  | {
      readonly kind: "both";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** The file changed outside Tisty. */
  | {
      /** Whether the file is gone. */
      readonly gone: boolean;
      readonly kind: "outside";
      /** Whether there is a file whose words can be taken into the document. */
      readonly mine: boolean;
      readonly why?: never;
    }
  /** It is a link now, or lies behind one, and Tisty follows none. */
  | {
      readonly kind: "linked";
      readonly gone?: never;
      readonly mine?: never;
      readonly why?: never;
    }
  /** Tisty cannot read it. */
  | {
      readonly kind: "unreadable";
      /** Why not. */
      readonly why: LinkedWhy;
      readonly gone?: never;
      readonly mine?: never;
    };

/** How a file the plugin wrote stands. */
export interface LinkedStatus {
  /** The copies kept of it. */
  readonly copies: readonly LinkedBackup[];
  /** The id of the document it was written from, or null when the plugin never wrote it. */
  readonly doc: string | null;
  /** The file, as linked.list names it. */
  readonly path: string;
  /** Where it stands. */
  readonly state: LinkedState;
}

/** What a file outside Tisty says. */
export interface LinkedText {
  /** Its text. It always comes whole. */
  readonly body: Body;
  /** The file, as linked.list names it. */
  readonly path: string;
}

/** Why a file the plugin wrote cannot be read. */
export type LinkedWhy =
  /** The system does not let Tisty through. */
  | "barred"
  /** It is larger than Tisty takes. */
  | "too-big"
  /** It could not be read. */
  | "unreadable";

/** One file to write or to take away. */
export interface LinkedWrite {
  /** What to do with it. */
  readonly do: LinkedDo;
  /** The file, under a name the person approved. */
  readonly path: string;
  /** The id of the document whose words go there. Only to write, and then it is needed. */
  readonly doc?: string;
}

/** One page of a list that can be read to its end. */
export interface ListOfClockAlarm {
  /** What this page holds. */
  readonly items: readonly ClockAlarm[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfDeviceProgram {
  /** What this page holds. */
  readonly items: readonly DeviceProgram[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfKey {
  /** What this page holds. */
  readonly items: readonly string[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfLinkedStatus {
  /** What this page holds. */
  readonly items: readonly LinkedStatus[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfStoreCard {
  /** What this page holds. */
  readonly items: readonly StoreCard[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** One page of a list that can be read to its end. */
export interface ListOfWslDistro {
  /** What this page holds. */
  readonly items: readonly WslDistro[];
  /**
   * What to send back as after for the page that follows, or null when this is the last. A call
   * that takes no after gives its whole list, and this is null. If one ever comes in pages, it will
   * be only for a plugin that asks for them.
   */
  readonly next: string | null;
}

/** What comes with a change. */
export type LiveKind =
  /** The whole answer, in place of the one before. */
  | "whole"
  /**
   * Only the items that are new, or changed, since the one before. Only of what never loses nor
   * moves one. One with an id the page has takes its place.
   */
  | "more"
  /** Nothing more: it can no longer be read. The plugin need not drop it. */
  | "over";

/**
 * One of the permissions a manifest may ask for more than once, told apart by the one field it
 * narrows it with. Empty, the
one it does not narrow.
 */
export interface Narrowed {
  /** What it hears of. */
  readonly event?: string;
  /** The folder of the person's. */
  readonly folder?: string;
  /** One of the sites. */
  readonly host?: string;
  /** The type of document, such as diary. */
  readonly kind?: string;
  /** The list of tasks. */
  readonly list?: string;
  /** The folder of Tisty's own. */
  readonly root?: string;
}

/** What a notice opens when it is pressed. */
export type NoticeKind =
  /** A task. It needs ui.open. */
  | "task"
  /** A document. It needs ui.open. */
  | "doc"
  /** One of the plugin's own views. It needs ui.views. */
  | "view";

/** Where a notice takes the person. */
export interface NoticeOpens {
  /** Its id, or that of the view in the manifest. */
  readonly id: string;
  /** What it opens. */
  readonly kind: NoticeKind;
}

/** How opening something of Tisty's ended. Never what the person saw there. */
export interface Opened {
  /** How it ended. */
  readonly answer: Outcome;
}

/** How a write or a question to the person ended. None of them is an error. */
export type Outcome =
  /** It is done. */
  | "done"
  /** It is kept, and nothing changes until the person decides. reviews.list tells it. */
  | "waiting"
  /** The person said no. */
  | "declined";

/** Which page of the plugin this is. */
export type PageKind =
  /** The one that runs out of sight and hears the commands. */
  | "main"
  /** A view of the sidebar. */
  | "view"
  /** A block inside a document. */
  | "block"
  /** The window of its own of a block. */
  | "block-window"
  /** A block drawn as an image, out of sight. */
  | "block-picture"
  /** A document of a type the plugin shows whole. */
  | "sheet"
  /** A card over a document of the AGENTS folder, and over no other. */
  | "card"
  /** What shows on opening a folder of Tisty's own that the plugin keeps. */
  | "folder";

/** What to record. */
export type Recorded =
  /** Sound, from the microphone. */
  | "sound"
  /** One photo, from the camera. */
  | "photo";

/** Why a call was refused. None of them counts against the plugin. */
export type Refusal =
  /** The message is not JSON. Tisty lets the page go. */
  | "unreadable"
  /** The message is JSON, but no call: it has no method, or no id that serves. */
  | "malformed"
  /** Tisty has no such method, or this page may not call it. */
  | "unknown"
  /** The arguments are not what the method takes. */
  | "invalid"
  /** Tisty could not do it. */
  | "failed"
  /** A permission is missing, or a click of the person is: data.lacks tells which. */
  | "denied"
  /** Too many calls of the plugin are running, or it asks again too soon. */
  | "busy"
  /** The call took longer than its limit. */
  | "timeout"
  /**
   * The call was let go before its answer came: its page, its plugin or a permission it ran on is
   * gone.
   */
  | "stopped"
  /** The person turned assistants off in Settings, Agents, so no plugin writes tasks either. */
  | "agents-off"
  /** What the plugin may keep, or do in a day, is at its limit. */
  | "full"
  /** The person has not approved that file outside Tisty. */
  | "unapproved"
  /**
   * What it names is not there, or is out of the reach of the plugin, which Tisty never tells
   * apart.
   */
  | "missing"
  /** It is larger than Tisty takes, or the whole message is. */
  | "too-big"
  /** What it names is in reach and does not admit it: data.cause tells why. */
  | "unfit"
  /** It changed meanwhile, so nothing was written over it. */
  | "changed"
  /** It is locked, put away or closed. */
  | "locked"
  /** Another computer may hold something newer, or the text has not come down from it yet. */
  | "behind"
  /** The system does not let Tisty through. */
  | "barred"
  /** This system has no such thing. */
  | "absent"
  /** What it names is not running, and Tisty does not start it only to read it. */
  | "not-running"
  /**
   * The person turned off in Settings what this call needs. Only a call that names it among its own
   * refusals says it.
   */
  | "off"
  /** The person said no, so nothing was done. Do not ask again by yourself. */
  | "declined";

/** What came of a round of sync. */
export interface RoundRun {
  /** How it ended, never what moved. */
  readonly carried: Carried;
}

/** What comes with every refusal. */
export interface SaidData {
  /**
   * Tisty's own words for it, in the person's language, to be shown as they are. Decide on the
   * message, never on these: they change with the language and from one version to another.
   */
  readonly said: string;
}

/** How a write ended. */
export interface Settled {
  /** How it ended. */
  readonly answer: Outcome;
  /**
   * Names what the one thing it wrote said once it was written, to send with the next write. Null
   * when there is none, or several.
   */
  readonly print: string | null;
  /** What reviews.open takes to show it, while it waits. Null otherwise. */
  readonly review: string | null;
  /** What it made or changed, once done. Empty otherwise. */
  readonly things: readonly Thing[];
}

/** What the plugin shared. */
export interface ShareMade {
  /**
   * An https address with no port and no user, on a host approved for network.fetch. Tisty refuses
   * any other.
   */
  readonly link: string;
  /** The plugin's own name for the share, which Tisty gives back in the other calls. */
  readonly share: string;
}

/** Where a share is now. */
export interface ShareRenewed {
  /** An address held to the same as the one of share.create. */
  readonly link: string;
}

/** How a share stands. */
export interface ShareStanding {
  /** Whether its link still opens the document. */
  readonly live: boolean;
}

/** The document a page is of. */
export interface SheetParent {
  /** The id of the document. */
  readonly id: string;
  /** Its title, or null when it has none. */
  readonly title: string | null;
}

/** Whether a notice went out. */
export interface Shown {
  /** False when the person is in focus mode: say it in the plugin's own page. */
  readonly shown: boolean;
}

/** Something the plugin keeps, with its name and its place. */
export interface StoreCard {
  /** The name it is kept under. */
  readonly key: string;
  /** What it hangs from, or null when it hangs from nothing. */
  readonly of: Thing | null;
  /** Whether it goes to the person's other computers. */
  readonly synced: boolean;
  /** What was kept. */
  readonly value: unknown;
}

/** What the plugin kept under a name. */
export interface Stored {
  /** What was kept, or null when there is nothing. */
  readonly value: unknown;
}

/** How this computer syncs. */
export type SyncMode =
  /** Through nothing. */
  | "off"
  /** Through a folder the person chose. */
  | "folder"
  /** Through the cloud. */
  | "cloud";

/** How this computer syncs, and when it last did. */
export interface SyncState {
  /** When it last did, or null when it never has or does not sync. */
  readonly lastAt: string | null;
  /** How it syncs. */
  readonly mode: SyncMode;
}

/** One task or one document that changed. */
export interface TaskChange {
  /** What became of it. */
  readonly change: Became;
  /** The id of the task or the document. */
  readonly id: string;
}

/** Words of the plugin, drawn. */
export interface TextDrawn {
  /** Its HTML, ready to put on the page. */
  readonly html: string;
}

/**
 * One thing of the person's or of the plugin's. A call that takes any of several kinds of thing
 * takes them this way, and says which; one that takes a single kind asks for its id alone. Naming
 * one gives no right over it: a call never hands over what the plugin could not read by itself.
 */
export type Thing =
  /** A document, or one entry of it. */
  | {
      /** The id of the document, as docs.list gives it. */
      readonly doc: string;
      /** One of its entries, as docs.listEntries names it. */
      readonly entry?: string;
      /** It as it was then, by the name history.list gives that version. */
      readonly version?: string;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A task. */
  | {
      /** The id of the task, as tasks.list gives it. */
      readonly task: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A folder of Tisty. */
  | {
      /** The id of the folder, as docs.listFolders gives it. */
      readonly folder: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly task?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A place outside Tisty the person chose, or a file or a folder in it. */
  | {
      /** The place, as places.list names it. Never where it is. */
      readonly place: string;
      /**
       * The file or the folder in it, by its path from the place, with /. Left out, the place
       * itself.
       */
      readonly file?: Inside;
      /** It as it was then, by the name history.list gives that version. */
      readonly version?: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A file kept inside Tisty. */
  | {
      /** The file, as files.list names it. */
      readonly attached: Inside;
      /** It as it was then, by the name history.list gives that version. */
      readonly version?: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** What the plugin keeps for itself. */
  | {
      /** Its key, as store.set took it. */
      readonly own: string;
      /** It as it was then, by the name history.list gives that version. */
      readonly version?: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A conversation with an agent. */
  | {
      /** The conversation, by its id. */
      readonly talk: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly review?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** What waits for the person to decide: what is proposed. */
  | {
      /** Which one, as reviews.list names it. */
      readonly review: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly script?: never;
      readonly text?: never;
    }
  /** A script of the plugin's own that the person approved. */
  | {
      /** Its name, as processes.keep took it. */
      readonly script: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly text?: never;
    }
  /** Loose words, which are nowhere yet. */
  | {
      /** The words. */
      readonly text: string;
      readonly doc?: never;
      readonly entry?: never;
      readonly version?: never;
      readonly task?: never;
      readonly folder?: never;
      readonly file?: never;
      readonly place?: never;
      readonly attached?: never;
      readonly own?: never;
      readonly talk?: never;
      readonly review?: never;
      readonly script?: never;
    };

/** What a plugin says with words it did not keep. */
export interface UnfitData {
  /**
   * Why, on one line of up to 200 characters. Only a plugin sends it, in answer to capture.keep.
   */
  readonly reason: string;
}

/** What the plugin watches from now on. */
export interface Watching {
  /** Its name, which live.changed says each time. */
  readonly watch: string;
}

/** A Linux the person has on Windows. */
export interface WslDistro {
  /** Its id, which stays when it is renamed. */
  readonly id: string;
  /** What it is called. */
  readonly name: string;
  /** Whether it is running now. Asking never starts it. */
  readonly running: boolean;
}
