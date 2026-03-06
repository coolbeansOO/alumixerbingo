const QUESTIONS = [
  { question: "What is the capital of France?", answer: "paris" },
  { question: "How many sides does a hexagon have?", answer: "6" },
  { question: "What is the largest planet in our solar system?", answer: "jupiter" },
  { question: "What color do you get when you mix red and blue?", answer: "purple" },
  { question: "How many legs does a spider have?", answer: "8" },
  { question: "What is 7 × 8?", answer: "56" },
  { question: "What gas do plants absorb from the air?", answer: "carbon dioxide" },
  { question: "What is the fastest land animal?", answer: "cheetah" },
  { question: "How many continents are there?", answer: "7" },
  { question: "What is the chemical symbol for water?", answer: "h2o" },
  { question: "Who wrote Romeo and Juliet?", answer: "shakespeare" },
  { question: "What is the square root of 144?", answer: "12" },
  { question: "How many minutes are in an hour?", answer: "60" },
  { question: "What is the smallest prime number?", answer: "2" },
  { question: "What ocean is the largest?", answer: "pacific" },
  { question: "How many bones are in the adult human body?", answer: "206" },
  { question: "What is the capital of Japan?", answer: "tokyo" },
  { question: "What currency does the USA use?", answer: "dollar" },
  { question: "What is the boiling point of water in Celsius?", answer: "100" },
  { question: "How many players are on a soccer team?", answer: "11" },
  { question: "What instrument has 88 keys?", answer: "piano" },
  { question: "What is the longest river in the world?", answer: "nile" },
  { question: "How many hours are in a day?", answer: "24" },
  { question: "What is the capital of Australia?", answer: "canberra" },
  { question: "What is 15% of 200?", answer: "30" },
  { question: "How many vowels are in the English alphabet?", answer: "5" },
  { question: "What is the hardest natural substance?", answer: "diamond" },
  { question: "What planet is known as the Red Planet?", answer: "mars" },
  { question: "How many days are in a leap year?", answer: "366" },
  { question: "What is the capital of Brazil?", answer: "brasilia" },
  { question: "How many strings does a standard guitar have?", answer: "6" },
  { question: "What is the speed of light approximately (in km/s)?", answer: "300000" },
  { question: "What is the largest country by area?", answer: "russia" },
  { question: "How many teeth does an adult human have?", answer: "32" },
  { question: "What is the tallest mountain in the world?", answer: "everest" }
];

function getShuffledQuestions() {
  const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 24);
}
