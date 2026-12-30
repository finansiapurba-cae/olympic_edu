// Each round uses the vocabulary word at the same position in its English adventure.
// Sentences, field notes and answers are English reading material in all interface languages.
export const sentenceRounds: Record<number, string[][]> = {
  106: [
    ["The moon", "is", "shining", "above us."],
    ["We", "can", "see", "a bright planet."],
    ["The comet", "has", "an", "icy centre."],
  ],
  108: [
    ["The waves", "are", "washing", "a shell", "onto the sand."],
    ["A starfish", "can", "move", "very slowly."],
    ["Bibi", "finds", "a", "shiny pearl."],
  ],
  111: [
    ["The whale", "is", "carrying", "our letters."],
    ["A dolphin", "can", "jump", "above the waves."],
    ["The seal", "rests", "on", "a", "rock."],
  ],
  117: [
    ["The pot", "is", "sitting", "on the stove."],
    ["We", "can", "stir", "the soup."],
    ["Bibi", "needs", "a", "clean spoon."],
  ],
};

type Grammar = "every" | "past" | "compare";
export interface EditRound {
  draft: string;
  mistaken: string;
  correct: string;
  alternatives: string[];
  grammar: Grammar;
}
function edit(draft: string, mistaken: string, correct: string, alternatives: string[], grammar: Grammar): EditRound {
  return { draft, mistaken, correct, alternatives, grammar };
}
export const editRounds: Record<number, EditRound[]> = {
  119: [
    edit("Every week, Bibi fold paper for her sketches.", "fold", "folds", ["folding", "folder"], "every"),
    edit("Yesterday, I mix blue and yellow paint.", "mix", "mixed", ["mixes", "mixing"], "past"),
    edit("This frame is light than the wooden one.", "light", "lighter", ["lightest", "lightly"], "compare"),
  ],
  120: [
    edit("At each show, the magician wear a purple hat.", "wear", "wears", ["wearing", "worn"], "every"),
    edit("Last night, the magician wave her wand.", "wave", "waved", ["waves", "waving"], "past"),
    edit("The paper flower is bright than the silk one.", "bright", "brighter", ["brightest", "brightly"], "compare"),
  ],
  124: [
    edit("Every morning, Fox write a letter.", "write", "writes", ["writing", "written"], "every"),
    edit("Yesterday, Bibi stick a stamp on the parcel.", "stick", "stuck", ["sticks", "sticking"], "past"),
    edit("This mailbox is tall than the other one.", "tall", "taller", ["tallest", "tallness"], "compare"),
  ],
  127: [
    edit("Every day, the owl check my ticket.", "check", "checks", ["checking", "checklist"], "every"),
    edit("Yesterday, I take my bag onto the train.", "take", "took", ["taking", "takes"], "past"),
    edit("This whistle is loud than the station bell.", "loud", "louder", ["loudest", "loudly"], "compare"),
  ],
};

export interface EvidenceRound {
  question: string;
  evidence: [string, string];
  otherNotes: [string, string];
  answer: string;
  alternatives: [string, string];
}
function investigate(question: string, evidence: [string, string], otherNotes: [string, string], answer: string, alternatives: [string, string]): EvidenceRound {
  return { question, evidence, otherNotes, answer, alternatives };
}
export const evidenceRounds: Record<number, EvidenceRound[]> = {
  121: [
    investigate("Which tent should four campers take?",
      ["All four campers must sleep in one tent.", "Only the yellow tent has room for four."],
      ["The green tent is the lightest.", "The blue tent has a large window."],
      "Take the yellow tent.",
      ["Take the green tent.", "Take the blue tent."]),
    investigate("Which torch can Bibi use right now?",
      ["Bibi has only small batteries.", "Only the blue torch takes small batteries."],
      ["The red torch has a long handle.", "The green torch is waterproof."],
      "Use the blue torch.",
      ["Use the green torch.", "Use the red torch."]),
    investigate("Which way should the campers turn?",
      ["On the map, the stream is east of camp.", "At this sign, the right-hand path goes east."],
      ["The left-hand path passes an oak tree.", "The straight path climbs a hill."],
      "Turn right to reach the stream.",
      ["Turn left to reach the stream.", "Go straight to reach the stream."]),
  ],
  123: [
    investigate("Which map will guide us to the cave?",
      ["The cave is on Gull Island.", "Only the green map shows Gull Island."],
      ["The blue map shows a lighthouse.", "The red map is the oldest."],
      "Take the green map.",
      ["Take the red map.", "Take the blue map."]),
    investigate("Which key will open the chest?",
      ["The chest opens with a key that has three teeth.", "Only the brass key has three teeth."],
      ["The silver key is on a red ribbon.", "The iron key is the heaviest."],
      "Use the brass key.",
      ["Use the silver key.", "Use the iron key."]),
    investigate("Where did the shiny coin end up?",
      ["Bibi put the coin in a striped pouch.", "The captain put the striped pouch in her cabin."],
      ["A plain pouch lies under the mast.", "The empty coin box is on the beach."],
      "The coin is in the cabin.",
      ["The coin is under the mast.", "The coin is on the beach."]),
  ],
  125: [
    investigate("Which wheel will fit the moon cart?",
      ["The cart needs a wheel with six holes.", "Only the silver wheel has six holes."],
      ["The red wheel is the largest.", "The gold wheel came from a bike."],
      "Fit the silver wheel.",
      ["Fit the gold wheel.", "Fit the red wheel."]),
    investigate("Where should Fox look for the missing bolt?",
      ["Fox put the bolt in the smallest drawer.", "The drawer marked B is smaller than all the others."],
      ["Drawer A has a blue handle.", "Drawer C is next to the door."],
      "Open drawer B.",
      ["Open drawer A.", "Open drawer C."]),
    investigate("Which battery will last for the whole trip?",
      ["The cart will travel for five hours.", "Only the square battery lasts at least five hours."],
      ["The round battery is the lightest.", "The flat battery fits in a pocket."],
      "Choose the square battery.",
      ["Choose the round battery.", "Choose the flat battery."]),
  ],
  126: [
    investigate("Which key will open the tower door?",
      ["The tower door needs a key marked with a bird.", "Only the copper key has a bird on it."],
      ["The iron key is the longest.", "The silver key hangs by the stairs."],
      "Try the copper key.",
      ["Try the silver key.", "Try the iron key."]),
    investigate("Which crown belongs to the queen?",
      ["The queen wears the oldest crown.", "The blue crown is older than all the others."],
      ["The red crown is the tallest.", "The gold crown has the most jewels."],
      "Return the blue crown.",
      ["Return the red crown.", "Return the gold crown."]),
    investigate("Where is the diamond now?",
      ["The guard wrapped the diamond in a purple scarf.", "Bibi carried the purple scarf into the library."],
      ["The diamond box is still in the tower.", "A white scarf hangs in the hall."],
      "It is in the library.",
      ["It is in the tower.", "It is in the hall."]),
  ],
};

// Second level: three more rounds for every mission, with the same words in new sentences.
const sentenceMore: typeof sentenceRounds = {
  106: [
    ["The planets", "are", "moving", "around the sun."],
    ["A telescope", "can", "show", "a small planet."],
    ["Fox", "draws", "an", "orange comet."],
  ],
  108: [
    ["The children", "are", "looking for", "shells", "on the beach."],
    ["A crab", "can", "walk", "past the starfish."],
    ["The oyster", "hides", "a", "round pearl."],
  ],
  111: [
    ["Two whales", "are", "singing", "in the deep sea."],
    ["The dolphins", "can", "swim", "very fast."],
    ["A seal", "eats", "an", "early breakfast."],
  ],
  117: [
    ["Bibi", "is", "washing", "the big pot."],
    ["Hot soup", "can", "keep", "us", "warm."],
    ["Fox", "wants", "an", "extra spoon."],
  ],
};
const editMore: typeof editRounds = {
  119: [
    edit("Every day, my sister draw on clean paper.", "draw", "draws", ["drawing", "drawn"], "every"),
    edit("Last week, we paint the garden wall.", "paint", "painted", ["paints", "painting"], "past"),
    edit("The new frame is strong than the old one.", "strong", "stronger", ["strongest", "strongly"], "compare"),
  ],
  120: [
    edit("Every evening, the rabbit hide in the hat.", "hide", "hides", ["hiding", "hidden"], "every"),
    edit("Yesterday, the magician find her wand under the bed.", "find", "found", ["finds", "finding"], "past"),
    edit("The red flower is small than the yellow one.", "small", "smaller", ["smallest", "smallness"], "compare"),
  ],
  124: [
    edit("Every Friday, Bibi read a letter from her friend.", "read", "reads", ["reading", "reader"], "every"),
    edit("Last month, Fox buy a stamp with a bird on it.", "buy", "bought", ["buys", "buying"], "past"),
    edit("My street is quiet than the street with the mailbox.", "quiet", "quieter", ["quietest", "quietly"], "compare"),
  ],
  127: [
    edit("Every morning, the driver sell tickets.", "sell", "sells", ["selling", "sold"], "every"),
    edit("Last night, Fox leave his bag at the station.", "leave", "left", ["leaves", "leaving"], "past"),
    edit("The fast train is long than the old train.", "long", "longer", ["longest", "length"], "compare"),
  ],
};
const evidenceMore: typeof evidenceRounds = {
  121: [
    investigate("Where should we put the tent?",
      ["The tent must stay dry tonight.", "Only the ground under the big tree is dry."],
      ["The ground near the river is flat.", "The ground on the hill is soft."],
      "Put it under the big tree.",
      ["Put it near the river.", "Put it on the hill."]),
    investigate("Who has the torch now?",
      ["Bibi gave the torch to the tallest camper.", "Fox is taller than all the other campers."],
      ["Rabbit carries the water bottle.", "Bear has the warmest coat."],
      "Fox has the torch.",
      ["Rabbit has the torch.", "Bear has the torch."]),
    investigate("When will the campers reach the lake?",
      ["The map says the walk takes two hours.", "The campers leave at nine o'clock."],
      ["The lake is very cold at eight o'clock.", "Lunch is at twelve o'clock."],
      "They will arrive at eleven o'clock.",
      ["They will arrive at eight o'clock.", "They will arrive at twelve o'clock."]),
  ],
  123: [
    investigate("Which path on the map is safe?",
      ["The safe path goes past three trees.", "Only the short path goes past three trees."],
      ["The long path goes past a river.", "The dark path goes past a cave."],
      "Take the short path.",
      ["Take the long path.", "Take the dark path."]),
    investigate("Where is the captain's key?",
      ["The captain keeps the key in her left boot.", "Her left boot is under the bed."],
      ["Her right boot is near the door.", "Her hat is on the table."],
      "The key is under the bed.",
      ["The key is near the door.", "The key is on the table."]),
    investigate("Who found the gold coin?",
      ["The gold coin was in the sand.", "Only Rabbit looked in the sand."],
      ["Fox looked in the boat.", "Bear looked behind the rocks."],
      "Rabbit found it.",
      ["Fox found it.", "Bear found it."]),
  ],
  125: [
    investigate("Which wheel needs new air?",
      ["The wheel with a hole needs new air.", "The front wheel has a small hole."],
      ["The back wheel is dirty.", "The extra wheel is blue."],
      "The front wheel needs new air.",
      ["The back wheel needs new air.", "The extra wheel needs new air."]),
    investigate("Which box has the long bolt?",
      ["The long bolt is in the heaviest box.", "The green box is heavier than all the others."],
      ["The red box is on the table.", "The white box is open."],
      "It is in the green box.",
      ["It is in the red box.", "It is in the white box."]),
    investigate("Why did the lamp stop?",
      ["The lamp stops when its battery is empty.", "Fox used the battery all night."],
      ["The lamp is on the table.", "The window is open."],
      "The battery is empty.",
      ["The table is broken.", "The window is too small."]),
  ],
  126: [
    investigate("Which key opens the garden gate?",
      ["The gate opens with the smallest key.", "The gold key is smaller than all the others."],
      ["The green key is new.", "The black key is heavy."],
      "Use the gold key.",
      ["Use the green key.", "Use the black key."]),
    investigate("Who wore the crown at the party?",
      ["Only the winner of the dance wore the crown.", "Bibi won the dance."],
      ["Fox played the drum.", "Rabbit made the cake."],
      "Bibi wore the crown.",
      ["Fox wore the crown.", "Rabbit wore the crown."]),
    investigate("When did the diamond disappear?",
      ["The diamond was in its box at six o'clock.", "The box was empty at seven o'clock."],
      ["The party started at eight o'clock.", "The guard woke up at five o'clock."],
      "It disappeared between six and seven.",
      ["It disappeared before six.", "It disappeared after eight."]),
  ],
};
/** Rounds of a mission; level 2 uses new sentences. */
export const sentencesFor = (id: number, level: number) => (level > 1 ? sentenceMore : sentenceRounds)[id];
export const editsFor = (id: number, level: number) => (level > 1 ? editMore : editRounds)[id];
export const evidenceFor = (id: number, level: number) => (level > 1 ? evidenceMore : evidenceRounds)[id];
