import { Riddle } from '../types';

export const defaultRiddles: Riddle[] = [
  {
    id: 'letter_b',
    question: '“I bounce in the playground and pop in bubbles when they burst.” Which letter am I?',
    answer: 'B',
    category: 'playground',
    hints: [
      'Think of bouncing bouncy balls and popping bubbles!',
      'What letter makes a bubbly "b-b-b" sound?',
      'My name is the letter B!'
    ],
    options: ['A', 'B', 'C'],
    funFact: 'Bubbles get their perfectly round shape from soft air trapped inside soapy water!',
    difficulty: 'easy'
  },
  {
    id: 'letter_d',
    question: '“I beat in a drum and dance on a happy song.” Which letter am I?',
    answer: 'D',
    category: 'playground',
    hints: [
      'Think of a loud marching drum and a fast tap dance!',
      'What letter makes a rhythmic "d-d-d" sound?',
      'My name is the letter D!'
    ],
    options: ['D', 'J', 'T'],
    funFact: 'Drums are some of the oldest active musical instruments playing happy beats!',
    difficulty: 'easy'
  },
  {
    id: 'letter_h',
    question: '“I rise in hot air and help balloons float in the sky.” Which letter am I?',
    answer: 'H',
    category: 'sky',
    hints: [
      'Think of warm hot air helping balloons high in the blue sky!',
      'What letter makes a breathing "h-h-h" wind sound?',
      'My name is the letter H!'
    ],
    options: ['N', 'H', 'G'],
    funFact: 'Hot air is lighter than cool background air, which is why giant colorful balloons float so high!',
    difficulty: 'easy'
  },
  {
    id: 'letter_k',
    question: '“I am a kite who fly with a string and dance with the wind on a sunny day.” Which letter am I?',
    answer: 'K',
    category: 'sky',
    hints: [
      'Think of a fluttering kite, active koalas, and high kicks!',
      'What letter makes a sharp clicking "k-k-k" sound?',
      'My name is the letter K!'
    ],
    options: ['S', 'P', 'K'],
    funFact: 'Kites have been flying high for over 2,000 years for art, science, and pure outdoor fun!',
    difficulty: 'easy'
  },
  {
    id: 'letter_l',
    question: '“My light shine bright at night and guide your way in the dark.” Which letter am I?',
    answer: 'L',
    category: 'sky',
    hints: [
      'Think of a cozy lamp, a bright lantern, and laughing!',
      'What letter makes a pleasant "l-l-l" sound?',
      'My name is the letter L!'
    ],
    options: ['Z', 'L', 'Y'],
    funFact: 'Light is incredibly fast! It travels all the way from the Sun to the Earth in about 8 minutes!',
    difficulty: 'easy'
  },
  {
    id: 'letter_t',
    question: '“I stand tall like a tree and carry tea to your cup in the morning.” Which letter I am?',
    answer: 'T',
    category: 'bright_tall',
    hints: [
      'Think of giant tall green trees and a warm cup of morning tea!',
      'What letter makes a tapping "t-t-t" clock tick sound?',
      'My name is the letter T!'
    ],
    options: ['T', 'O', 'V'],
    funFact: 'Trees provide cooling shade and fresh clean oxygen for super brain power!',
    difficulty: 'easy'
  }
];
