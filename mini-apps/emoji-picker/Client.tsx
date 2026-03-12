'use client';

import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Emoji {
  char: string;
  name: string;
  category: string;
}

// Curated emoji list with categories
const emojis: Emoji[] = [
  // Smileys & People
  { char: '😀', name: 'grinning face', category: 'smileys' },
  { char: '😃', name: 'smiling face with open mouth', category: 'smileys' },
  { char: '😄', name: 'smiling face with smiling eyes', category: 'smileys' },
  { char: '😁', name: 'beaming face', category: 'smileys' },
  { char: '😅', name: 'grinning sweat', category: 'smileys' },
  { char: '😂', name: 'face with tears of joy', category: 'smileys' },
  { char: '🤣', name: 'rolling on floor laughing', category: 'smileys' },
  { char: '😊', name: 'smiling face with blush', category: 'smileys' },
  { char: '😇', name: 'smiling face with halo', category: 'smileys' },
  { char: '🙂', name: 'slightly smiling face', category: 'smileys' },
  { char: '😉', name: 'winking face', category: 'smileys' },
  { char: '😍', name: 'heart eyes', category: 'smileys' },
  { char: '🥰', name: 'smiling face with hearts', category: 'smileys' },
  { char: '😘', name: 'face blowing kiss', category: 'smileys' },
  { char: '😎', name: 'cool face sunglasses', category: 'smileys' },
  { char: '🤩', name: 'star struck', category: 'smileys' },
  { char: '🥳', name: 'partying face', category: 'smileys' },
  { char: '😏', name: 'smirking face', category: 'smileys' },
  { char: '😒', name: 'unamused face', category: 'smileys' },
  { char: '😔', name: 'pensive face', category: 'smileys' },
  { char: '😢', name: 'crying face', category: 'smileys' },
  { char: '😭', name: 'loudly crying face', category: 'smileys' },
  { char: '😤', name: 'huffing face', category: 'smileys' },
  { char: '😡', name: 'angry face', category: 'smileys' },
  { char: '🤔', name: 'thinking face', category: 'smileys' },
  { char: '🤫', name: 'shushing face', category: 'smileys' },
  { char: '🤭', name: 'face with hand over mouth', category: 'smileys' },
  { char: '🥺', name: 'pleading face', category: 'smileys' },
  { char: '😱', name: 'screaming face', category: 'smileys' },
  { char: '🤯', name: 'exploding head mind blown', category: 'smileys' },
  { char: '🥴', name: 'woozy face', category: 'smileys' },
  { char: '😴', name: 'sleeping face', category: 'smileys' },
  { char: '🤮', name: 'vomiting face', category: 'smileys' },
  { char: '🤧', name: 'sneezing face', category: 'smileys' },
  { char: '🤓', name: 'nerd face', category: 'smileys' },
  { char: '👻', name: 'ghost', category: 'smileys' },
  { char: '💀', name: 'skull dead', category: 'smileys' },
  { char: '🤖', name: 'robot', category: 'smileys' },
  { char: '👽', name: 'alien', category: 'smileys' },

  // Gestures & Body
  { char: '👍', name: 'thumbs up like', category: 'gestures' },
  { char: '👎', name: 'thumbs down dislike', category: 'gestures' },
  { char: '👏', name: 'clapping hands applause', category: 'gestures' },
  { char: '🙌', name: 'raising hands celebrate', category: 'gestures' },
  { char: '🤝', name: 'handshake deal', category: 'gestures' },
  { char: '🙏', name: 'folded hands pray thanks', category: 'gestures' },
  { char: '✌️', name: 'victory peace sign', category: 'gestures' },
  { char: '🤞', name: 'fingers crossed luck', category: 'gestures' },
  { char: '👌', name: 'ok hand perfect', category: 'gestures' },
  { char: '🤙', name: 'call me hand', category: 'gestures' },
  { char: '💪', name: 'flexed biceps strong', category: 'gestures' },
  { char: '👊', name: 'fist bump', category: 'gestures' },
  { char: '👋', name: 'waving hand hello bye', category: 'gestures' },
  { char: '✋', name: 'raised hand stop', category: 'gestures' },
  { char: '🖐️', name: 'hand with fingers splayed', category: 'gestures' },
  { char: '👆', name: 'pointing up', category: 'gestures' },
  { char: '👇', name: 'pointing down', category: 'gestures' },
  { char: '👈', name: 'pointing left', category: 'gestures' },
  { char: '👉', name: 'pointing right', category: 'gestures' },
  { char: '🤷', name: 'shrug', category: 'gestures' },
  { char: '🤦', name: 'facepalm', category: 'gestures' },
  { char: '💅', name: 'nail polish', category: 'gestures' },
  { char: '👀', name: 'eyes looking', category: 'gestures' },
  { char: '👁️', name: 'eye', category: 'gestures' },
  { char: '🧠', name: 'brain', category: 'gestures' },
  { char: '❤️', name: 'red heart love', category: 'gestures' },
  { char: '🧡', name: 'orange heart', category: 'gestures' },
  { char: '💛', name: 'yellow heart', category: 'gestures' },
  { char: '💚', name: 'green heart', category: 'gestures' },
  { char: '💙', name: 'blue heart', category: 'gestures' },
  { char: '💜', name: 'purple heart', category: 'gestures' },
  { char: '🖤', name: 'black heart', category: 'gestures' },
  { char: '💔', name: 'broken heart', category: 'gestures' },
  { char: '💯', name: 'hundred points perfect', category: 'gestures' },
  { char: '💢', name: 'anger symbol', category: 'gestures' },
  { char: '💥', name: 'collision boom explosion', category: 'gestures' },
  { char: '💫', name: 'dizzy star', category: 'gestures' },
  { char: '💬', name: 'speech bubble comment', category: 'gestures' },
  { char: '💭', name: 'thought bubble', category: 'gestures' },
  { char: '🔥', name: 'fire hot lit', category: 'gestures' },

  // Animals & Nature
  { char: '🐶', name: 'dog face', category: 'animals' },
  { char: '🐱', name: 'cat face', category: 'animals' },
  { char: '🐭', name: 'mouse face', category: 'animals' },
  { char: '🐹', name: 'hamster face', category: 'animals' },
  { char: '🐰', name: 'rabbit bunny face', category: 'animals' },
  { char: '🦊', name: 'fox face', category: 'animals' },
  { char: '🐻', name: 'bear face', category: 'animals' },
  { char: '🐼', name: 'panda face', category: 'animals' },
  { char: '🐨', name: 'koala', category: 'animals' },
  { char: '🐯', name: 'tiger face', category: 'animals' },
  { char: '🦁', name: 'lion face', category: 'animals' },
  { char: '🐮', name: 'cow face', category: 'animals' },
  { char: '🐷', name: 'pig face', category: 'animals' },
  { char: '🐸', name: 'frog face', category: 'animals' },
  { char: '🐵', name: 'monkey face', category: 'animals' },
  { char: '🐔', name: 'chicken', category: 'animals' },
  { char: '🐧', name: 'penguin', category: 'animals' },
  { char: '🐦', name: 'bird', category: 'animals' },
  { char: '🦅', name: 'eagle', category: 'animals' },
  { char: '🦆', name: 'duck', category: 'animals' },
  { char: '🦉', name: 'owl', category: 'animals' },
  { char: '🐺', name: 'wolf face', category: 'animals' },
  { char: '🐗', name: 'boar', category: 'animals' },
  { char: '🐴', name: 'horse face', category: 'animals' },
  { char: '🦄', name: 'unicorn', category: 'animals' },
  { char: '🐝', name: 'honeybee bee', category: 'animals' },
  { char: '🐛', name: 'bug caterpillar', category: 'animals' },
  { char: '🦋', name: 'butterfly', category: 'animals' },
  { char: '🐌', name: 'snail', category: 'animals' },
  { char: '🐞', name: 'ladybug', category: 'animals' },
  { char: '🐢', name: 'turtle', category: 'animals' },
  { char: '🐍', name: 'snake', category: 'animals' },
  { char: '🦎', name: 'lizard', category: 'animals' },
  { char: '🦖', name: 'dinosaur t-rex', category: 'animals' },
  { char: '🐙', name: 'octopus', category: 'animals' },
  { char: '🦑', name: 'squid', category: 'animals' },
  { char: '🦐', name: 'shrimp', category: 'animals' },
  { char: '🐬', name: 'dolphin', category: 'animals' },
  { char: '🐳', name: 'whale', category: 'animals' },
  { char: '🦈', name: 'shark', category: 'animals' },
  { char: '🐊', name: 'crocodile alligator', category: 'animals' },
  { char: '🌸', name: 'cherry blossom sakura', category: 'animals' },
  { char: '🌹', name: 'rose flower', category: 'animals' },
  { char: '🌻', name: 'sunflower', category: 'animals' },
  { char: '🌼', name: 'blossom flower', category: 'animals' },
  { char: '🌺', name: 'hibiscus flower', category: 'animals' },
  { char: '🌲', name: 'evergreen tree', category: 'animals' },
  { char: '🌳', name: 'deciduous tree', category: 'animals' },
  { char: '🌴', name: 'palm tree', category: 'animals' },
  { char: '🌵', name: 'cactus', category: 'animals' },
  { char: '🍀', name: 'four leaf clover luck', category: 'animals' },

  // Food & Drink
  { char: '🍎', name: 'red apple', category: 'food' },
  { char: '🍊', name: 'orange tangerine', category: 'food' },
  { char: '🍋', name: 'lemon', category: 'food' },
  { char: '🍌', name: 'banana', category: 'food' },
  { char: '🍉', name: 'watermelon', category: 'food' },
  { char: '🍇', name: 'grapes', category: 'food' },
  { char: '🍓', name: 'strawberry', category: 'food' },
  { char: '🍑', name: 'peach', category: 'food' },
  { char: '🍒', name: 'cherries', category: 'food' },
  { char: '🥝', name: 'kiwi fruit', category: 'food' },
  { char: '🍅', name: 'tomato', category: 'food' },
  { char: '🥑', name: 'avocado', category: 'food' },
  { char: '🥕', name: 'carrot', category: 'food' },
  { char: '🌽', name: 'corn', category: 'food' },
  { char: '🥔', name: 'potato', category: 'food' },
  { char: '🍕', name: 'pizza', category: 'food' },
  { char: '🍔', name: 'hamburger burger', category: 'food' },
  { char: '🍟', name: 'french fries', category: 'food' },
  { char: '🌭', name: 'hot dog', category: 'food' },
  { char: '🥪', name: 'sandwich', category: 'food' },
  { char: '🌮', name: 'taco', category: 'food' },
  { char: '🌯', name: 'burrito', category: 'food' },
  { char: '🍜', name: 'ramen noodles', category: 'food' },
  { char: '🍝', name: 'spaghetti pasta', category: 'food' },
  { char: '🍣', name: 'sushi', category: 'food' },
  { char: '🍱', name: 'bento box', category: 'food' },
  { char: '🍳', name: 'cooking egg fried', category: 'food' },
  { char: '🥚', name: 'egg', category: 'food' },
  { char: '🧀', name: 'cheese wedge', category: 'food' },
  { char: '🥓', name: 'bacon', category: 'food' },
  { char: '🍞', name: 'bread', category: 'food' },
  { char: '🥐', name: 'croissant', category: 'food' },
  { char: '🍩', name: 'donut doughnut', category: 'food' },
  { char: '🍪', name: 'cookie', category: 'food' },
  { char: '🎂', name: 'birthday cake', category: 'food' },
  { char: '🍰', name: 'shortcake dessert', category: 'food' },
  { char: '🍫', name: 'chocolate bar', category: 'food' },
  { char: '🍬', name: 'candy', category: 'food' },
  { char: '🍭', name: 'lollipop', category: 'food' },
  { char: '🍦', name: 'ice cream', category: 'food' },
  { char: '☕', name: 'coffee hot beverage', category: 'food' },
  { char: '🍵', name: 'tea teacup', category: 'food' },
  { char: '🥤', name: 'cup with straw soda', category: 'food' },
  { char: '🍺', name: 'beer mug', category: 'food' },
  { char: '🍻', name: 'clinking beer mugs cheers', category: 'food' },
  { char: '🥂', name: 'clinking glasses champagne', category: 'food' },
  { char: '🍷', name: 'wine glass', category: 'food' },
  { char: '🍸', name: 'cocktail martini', category: 'food' },
  { char: '🧃', name: 'juice box', category: 'food' },

  // Activities & Objects
  { char: '⚽', name: 'soccer ball football', category: 'activities' },
  { char: '🏀', name: 'basketball', category: 'activities' },
  { char: '🏈', name: 'american football', category: 'activities' },
  { char: '⚾', name: 'baseball', category: 'activities' },
  { char: '🎾', name: 'tennis ball', category: 'activities' },
  { char: '🏐', name: 'volleyball', category: 'activities' },
  { char: '🎱', name: 'pool 8 ball', category: 'activities' },
  { char: '🏓', name: 'ping pong table tennis', category: 'activities' },
  { char: '🎯', name: 'bullseye target direct hit', category: 'activities' },
  { char: '🎮', name: 'video game controller', category: 'activities' },
  { char: '🕹️', name: 'joystick', category: 'activities' },
  { char: '🎲', name: 'dice game', category: 'activities' },
  { char: '🎰', name: 'slot machine', category: 'activities' },
  { char: '🧩', name: 'puzzle piece', category: 'activities' },
  { char: '🎨', name: 'artist palette paint', category: 'activities' },
  { char: '🎬', name: 'clapper board movie', category: 'activities' },
  { char: '🎤', name: 'microphone karaoke', category: 'activities' },
  { char: '🎧', name: 'headphones music', category: 'activities' },
  { char: '🎵', name: 'musical note', category: 'activities' },
  { char: '🎶', name: 'musical notes', category: 'activities' },
  { char: '🎸', name: 'guitar', category: 'activities' },
  { char: '🎹', name: 'piano keyboard', category: 'activities' },
  { char: '🥁', name: 'drum', category: 'activities' },
  { char: '🎺', name: 'trumpet', category: 'activities' },
  { char: '📸', name: 'camera photo', category: 'activities' },
  { char: '📹', name: 'video camera', category: 'activities' },
  { char: '💻', name: 'laptop computer', category: 'activities' },
  { char: '🖥️', name: 'desktop computer', category: 'activities' },
  { char: '📱', name: 'mobile phone smartphone', category: 'activities' },
  { char: '⌨️', name: 'keyboard', category: 'activities' },
  { char: '🖱️', name: 'computer mouse', category: 'activities' },
  { char: '💾', name: 'floppy disk save', category: 'activities' },
  { char: '📀', name: 'dvd cd disc', category: 'activities' },
  { char: '🔌', name: 'electric plug', category: 'activities' },
  { char: '🔋', name: 'battery', category: 'activities' },
  { char: '💡', name: 'light bulb idea', category: 'activities' },
  { char: '🔦', name: 'flashlight', category: 'activities' },
  { char: '📚', name: 'books stack', category: 'activities' },
  { char: '📖', name: 'open book', category: 'activities' },
  { char: '📝', name: 'memo note', category: 'activities' },
  { char: '✏️', name: 'pencil', category: 'activities' },
  { char: '✒️', name: 'pen black nib', category: 'activities' },
  { char: '📎', name: 'paperclip', category: 'activities' },
  { char: '📌', name: 'pushpin', category: 'activities' },
  { char: '📊', name: 'bar chart analytics', category: 'activities' },
  { char: '📈', name: 'chart increasing trending up', category: 'activities' },
  { char: '📉', name: 'chart decreasing trending down', category: 'activities' },
  { char: '🗂️', name: 'card index files', category: 'activities' },
  { char: '📁', name: 'file folder', category: 'activities' },
  { char: '📂', name: 'open file folder', category: 'activities' },

  // Travel & Places
  { char: '🚗', name: 'car automobile', category: 'travel' },
  { char: '🚕', name: 'taxi', category: 'travel' },
  { char: '🚌', name: 'bus', category: 'travel' },
  { char: '🚎', name: 'trolleybus', category: 'travel' },
  { char: '🚲', name: 'bicycle bike', category: 'travel' },
  { char: '🏍️', name: 'motorcycle', category: 'travel' },
  { char: '✈️', name: 'airplane', category: 'travel' },
  { char: '🚀', name: 'rocket spaceship', category: 'travel' },
  { char: '🚁', name: 'helicopter', category: 'travel' },
  { char: '🚢', name: 'ship', category: 'travel' },
  { char: '⛵', name: 'sailboat', category: 'travel' },
  { char: '🚂', name: 'locomotive train', category: 'travel' },
  { char: '🏠', name: 'house home', category: 'travel' },
  { char: '🏢', name: 'office building', category: 'travel' },
  { char: '🏥', name: 'hospital', category: 'travel' },
  { char: '🏫', name: 'school', category: 'travel' },
  { char: '🏪', name: 'convenience store', category: 'travel' },
  { char: '🏰', name: 'castle', category: 'travel' },
  { char: '⛪', name: 'church', category: 'travel' },
  { char: '🗽', name: 'statue of liberty', category: 'travel' },
  { char: '🗼', name: 'tokyo tower', category: 'travel' },
  { char: '🗻', name: 'mount fuji mountain', category: 'travel' },
  { char: '🏝️', name: 'desert island', category: 'travel' },
  { char: '🏖️', name: 'beach umbrella', category: 'travel' },
  { char: '⛰️', name: 'mountain', category: 'travel' },
  { char: '🌋', name: 'volcano', category: 'travel' },
  { char: '🏕️', name: 'camping tent', category: 'travel' },
  { char: '🌅', name: 'sunrise', category: 'travel' },
  { char: '🌄', name: 'sunrise over mountains', category: 'travel' },
  { char: '🌇', name: 'sunset city', category: 'travel' },
  { char: '🌃', name: 'night with stars city', category: 'travel' },
  { char: '🌉', name: 'bridge at night', category: 'travel' },
  { char: '🌌', name: 'milky way galaxy', category: 'travel' },
  { char: '🌠', name: 'shooting star', category: 'travel' },
  { char: '⭐', name: 'star', category: 'travel' },
  { char: '🌟', name: 'glowing star', category: 'travel' },
  { char: '✨', name: 'sparkles', category: 'travel' },
  { char: '⚡', name: 'lightning bolt zap', category: 'travel' },
  { char: '🌈', name: 'rainbow', category: 'travel' },
  { char: '☀️', name: 'sun sunny', category: 'travel' },
  { char: '🌙', name: 'crescent moon', category: 'travel' },
  { char: '☁️', name: 'cloud', category: 'travel' },
  { char: '🌧️', name: 'rain cloud', category: 'travel' },
  { char: '⛈️', name: 'thunderstorm', category: 'travel' },
  { char: '❄️', name: 'snowflake', category: 'travel' },
  { char: '🌊', name: 'wave ocean', category: 'travel' },

  // Symbols
  { char: '✅', name: 'check mark done', category: 'symbols' },
  { char: '❌', name: 'cross mark x wrong', category: 'symbols' },
  { char: '❓', name: 'question mark', category: 'symbols' },
  { char: '❗', name: 'exclamation mark', category: 'symbols' },
  { char: '⚠️', name: 'warning', category: 'symbols' },
  { char: '🚫', name: 'prohibited no', category: 'symbols' },
  { char: '🔴', name: 'red circle', category: 'symbols' },
  { char: '🟠', name: 'orange circle', category: 'symbols' },
  { char: '🟡', name: 'yellow circle', category: 'symbols' },
  { char: '🟢', name: 'green circle', category: 'symbols' },
  { char: '🔵', name: 'blue circle', category: 'symbols' },
  { char: '🟣', name: 'purple circle', category: 'symbols' },
  { char: '⚫', name: 'black circle', category: 'symbols' },
  { char: '⚪', name: 'white circle', category: 'symbols' },
  { char: '🔺', name: 'red triangle up', category: 'symbols' },
  { char: '🔻', name: 'red triangle down', category: 'symbols' },
  { char: '🔶', name: 'orange diamond', category: 'symbols' },
  { char: '🔷', name: 'blue diamond', category: 'symbols' },
  { char: '➕', name: 'plus sign add', category: 'symbols' },
  { char: '➖', name: 'minus sign subtract', category: 'symbols' },
  { char: '➗', name: 'division sign', category: 'symbols' },
  { char: '✖️', name: 'multiply', category: 'symbols' },
  { char: '♻️', name: 'recycling symbol', category: 'symbols' },
  { char: '💲', name: 'dollar sign money', category: 'symbols' },
  { char: '💵', name: 'dollar bill money', category: 'symbols' },
  { char: '💰', name: 'money bag', category: 'symbols' },
  { char: '💳', name: 'credit card', category: 'symbols' },
  { char: '🔑', name: 'key', category: 'symbols' },
  { char: '🔒', name: 'locked padlock', category: 'symbols' },
  { char: '🔓', name: 'unlocked padlock', category: 'symbols' },
  { char: '🔗', name: 'link chain', category: 'symbols' },
  { char: '⏰', name: 'alarm clock time', category: 'symbols' },
  { char: '⏱️', name: 'stopwatch timer', category: 'symbols' },
  { char: '📅', name: 'calendar date', category: 'symbols' },
  { char: '🔔', name: 'bell notification', category: 'symbols' },
  { char: '🔕', name: 'bell with slash muted', category: 'symbols' },
  { char: '📣', name: 'megaphone announcement', category: 'symbols' },
  { char: '📢', name: 'loudspeaker', category: 'symbols' },
  { char: '🎉', name: 'party popper celebration', category: 'symbols' },
  { char: '🎊', name: 'confetti ball', category: 'symbols' },
  { char: '🎁', name: 'gift present wrapped', category: 'symbols' },
  { char: '🏆', name: 'trophy winner', category: 'symbols' },
  { char: '🥇', name: 'gold medal first place', category: 'symbols' },
  { char: '🥈', name: 'silver medal second place', category: 'symbols' },
  { char: '🥉', name: 'bronze medal third place', category: 'symbols' },
  { char: '👑', name: 'crown king queen', category: 'symbols' },
  { char: '💎', name: 'gem diamond jewel', category: 'symbols' },
  { char: '🧲', name: 'magnet', category: 'symbols' },
  { char: '⚙️', name: 'gear settings cog', category: 'symbols' },
  { char: '🔧', name: 'wrench tool', category: 'symbols' },
  { char: '🔨', name: 'hammer tool', category: 'symbols' },
  { char: '⚒️', name: 'hammer and pick', category: 'symbols' },
  { char: '🛠️', name: 'hammer and wrench tools', category: 'symbols' },
  { char: '⚔️', name: 'crossed swords', category: 'symbols' },
  { char: '🛡️', name: 'shield', category: 'symbols' },
  { char: '💣', name: 'bomb', category: 'symbols' },
  { char: '🧪', name: 'test tube science', category: 'symbols' },
  { char: '🔬', name: 'microscope science', category: 'symbols' },
  { char: '🔭', name: 'telescope astronomy', category: 'symbols' },
  { char: '📡', name: 'satellite antenna', category: 'symbols' },
  { char: '🧭', name: 'compass', category: 'symbols' },
  { char: '🧙', name: 'mage wizard', category: 'symbols' },
  { char: '🪄', name: 'magic wand', category: 'symbols' },
];

const categoryIds = [
  { id: 'all', nameKey: 'miniApp_emojiPicker_catAll', emoji: '🔍' },
  { id: 'smileys', nameKey: 'miniApp_emojiPicker_catSmileys', emoji: '😀' },
  { id: 'gestures', nameKey: 'miniApp_emojiPicker_catGestures', emoji: '👍' },
  { id: 'animals', nameKey: 'miniApp_emojiPicker_catNature', emoji: '🐶' },
  { id: 'food', nameKey: 'miniApp_emojiPicker_catFood', emoji: '🍕' },
  { id: 'activities', nameKey: 'miniApp_emojiPicker_catActivities', emoji: '⚽' },
  { id: 'travel', nameKey: 'miniApp_emojiPicker_catTravel', emoji: '✈️' },
  { id: 'symbols', nameKey: 'miniApp_emojiPicker_catSymbols', emoji: '✅' },
];

export default function EmojiPicker() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [copied, setCopied] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);

  const filteredEmojis = useMemo(() => {
    let filtered = emojis;

    if (category !== 'all') {
      filtered = filtered.filter(e => e.category === category);
    }

    if (search.trim()) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(e =>
        e.name.toLowerCase().includes(searchLower) ||
        e.char === search
      );
    }

    return filtered;
  }, [search, category]);

  const handleCopy = async (emoji: string) => {
    await navigator.clipboard.writeText(emoji);
    setCopied(emoji);
    setTimeout(() => setCopied(null), 1000);

    // Add to recent (max 12, no duplicates)
    setRecent(prev => {
      const filtered = prev.filter(e => e !== emoji);
      return [emoji, ...filtered].slice(0, 12);
    });
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">😊</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_emojiPicker_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_emojiPicker_subtitle')}
        </p>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('miniApp_emojiPicker_searchPlaceholder')}
          className="w-full bg-gray-900 border border-gray-700 p-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
          autoFocus
        />
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categoryIds.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-3 py-1.5 border text-sm transition-colors ${
              category === cat.id
                ? 'border-cyan-400 text-cyan-400'
                : 'border-gray-700 text-gray-400 hover:border-gray-500'
            }`}
          >
            <span className="mr-1">{cat.emoji}</span>
            {t(cat.nameKey)}
          </button>
        ))}
      </div>

      {/* Recent */}
      {recent.length > 0 && !search && (
        <div className="mb-6">
          <div className="text-gray-500 text-xs mb-2">{t('miniApp_emojiPicker_recentlyUsed')}</div>
          <div className="flex flex-wrap gap-2">
            {recent.map((emoji, i) => (
              <button
                key={i}
                onClick={() => handleCopy(emoji)}
                className={`text-2xl p-2 border transition-colors ${
                  copied === emoji
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-gray-700 hover:border-cyan-400 hover:bg-gray-800'
                }`}
                title={t('miniApp_emojiPicker_clickToCopy')}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results count */}
      <div className="text-gray-500 text-xs mb-2">
        {filteredEmojis.length} {t('miniApp_emojiPicker_found')}
      </div>

      {/* Emoji Grid */}
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-1">
        {filteredEmojis.map((emoji, i) => (
          <button
            key={i}
            onClick={() => handleCopy(emoji.char)}
            className={`text-2xl p-2 border transition-all group relative ${
              copied === emoji.char
                ? 'border-green-500 bg-green-500/10 scale-110'
                : 'border-transparent hover:border-gray-700 hover:bg-gray-800'
            }`}
            title={emoji.name}
          >
            {emoji.char}
            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-800 text-white text-xs whitespace-nowrap rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              {emoji.name}
            </span>
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filteredEmojis.length === 0 && (
        <div className="border border-gray-800 border-dashed p-8 text-center">
          <p className="text-gray-500">{t('miniApp_emojiPicker_noResults')} &quot;{search}&quot;</p>
        </div>
      )}

      {/* Copied notification */}
      {copied && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded shadow-lg">
          {t('miniApp_emojiPicker_copiedToClipboard')} {copied}
        </div>
      )}
    </div>
  );
}
