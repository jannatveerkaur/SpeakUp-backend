// Enhanced AI-like supportive responses with natural conversation flow

const supportiveResponses = {
  greetings: [
    "Hello! I'm so glad you reached out. How are you feeling today? I'm here to listen and help in any way I can.",
    "Hi there! Welcome, I'm here for you. How are you doing? What's on your mind today?",
    "Hey! It's good to hear from you. How can I support you today? Feel free to share whatever is on your heart.",
    "Hello! Thank you for being here. How are you? I'm here to listen and help you through whatever you're facing.",
  ],
  
  checkIn: [
    "I'm here to support you. What's been going on? How have you been feeling lately?",
    "How are things with you? I'm listening. Feel free to share as much or as little as you'd like.",
    "I'm glad you're here. What would you like to talk about today? I'm here to help.",
    "Thank you for reaching out. What's troubling you? I'm here to support you through this.",
  ],
  
  stress: [
    "I understand you're feeling stressed. Here are some techniques that can help: Try the 5-4-3-2-1 grounding method (name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste). Also, break your tasks into smaller, manageable steps.",
    "Stress can be overwhelming. Try these: 1) Take a 10-minute walk outside, 2) Practice deep breathing for 5 minutes, 3) Write down your worries and prioritize them, 4) Reach out to a friend. Which one feels most doable right now?",
    "Let me share some stress relief strategies: Progressive muscle relaxation (tense and release each muscle group), listening to calming music, doing a brief meditation, or exercising for 20 minutes. Even small actions can make a big difference.",
    "Here's what can help with stress: Schedule short breaks every hour, practice saying 'no' to non-essential tasks, keep a stress journal, and ensure you're getting enough sleep. Start with just one of these today.",
  ],
  
  anxiety: [
    "For anxiety, try the 4-7-8 breathing technique: Breathe in for 4 counts, hold for 7, exhale for 8. Repeat 4 times. Also, try naming your anxiety - sometimes just acknowledging it reduces its power.",
    "Here are proven anxiety management techniques: 1) Ground yourself by holding ice cubes or splashing cold water on your face, 2) Challenge anxious thoughts by asking 'Is this thought helpful?', 3) Create a worry time - set aside 15 minutes daily to worry, then let it go.",
    "I recommend these anxiety tools: Keep a thought journal to track triggers, practice mindfulness meditation for 10 minutes daily, limit caffeine, and use the STOP method (Stop, Take a breath, Observe, Proceed mindfully).",
    "Try these anxiety reducers: Regular exercise (even 15 minutes helps), limit social media before bed, practice progressive muscle relaxation, connect with nature, and consider apps like Headspace or Calm for guided exercises.",
  ],
  
  sad: [
    "When feeling sad, these can help: 1) Get outside for 15 minutes of sunlight, 2) Move your body (dance, walk, stretch), 3) Connect with one person, 4) Do one small task you've been avoiding. Small wins matter.",
    "Here's what research shows helps with sadness: Maintain a regular sleep schedule, eat nourishing meals, practice self-compassion (talk to yourself like you would a friend), engage in activities you used to enjoy even if you don't feel like it, and limit alcohol.",
    "Try these mood-boosting strategies: Write down 3 things you're grateful for, help someone else (even something small), listen to uplifting music, spend time with a pet, or watch something that makes you laugh. What sounds manageable?",
    "I suggest: Create a routine (even a simple one), reach out to a friend for a video call, do something creative (draw, write, cook), take a warm shower or bath, and be patient with yourself. Healing takes time.",
  ],
  
  lonely: [
    "For loneliness, here are concrete steps: 1) Join an online community or local group based on your interests, 2) Volunteer (it creates connection and purpose), 3) Take a class or workshop, 4) Schedule regular video calls with friends/family. Start with one this week.",
    "Let me share practical ways to combat loneliness: Reach out to an old friend you've been thinking about, join a book club or hobby group, talk to neighbors, use apps like Meetup to find local events, or adopt a pet if possible. Connection is key.",
    "Try these loneliness remedies: Go to a coffee shop and work there (parallel presence helps), join online communities like Discord or Reddit for your interests, attend local events or classes, practice self-compassion, and remember that quality matters more than quantity in friendships.",
    "Here's what can help: Set a goal to have one meaningful interaction daily (even commenting online), call or text someone you care about, join a support group, participate in group fitness classes, or start a new hobby that involves others. You deserve connection.",
  ],
  
  suggestions: [
    "Here are some practical suggestions: 1) Create a daily routine with small, achievable goals, 2) Practice self-care basics (sleep, nutrition, movement), 3) Limit negative self-talk, 4) Connect with at least one person daily, 5) Try one new coping technique this week.",
    "I recommend trying: Journaling for 10 minutes each morning, practicing gratitude (write 3 things daily), setting boundaries with technology, spending time in nature, engaging in creative activities, and being consistent with small positive habits.",
    "Let me suggest these evidence-based strategies: Cognitive behavioral techniques (challenging negative thoughts), mindfulness meditation, regular physical activity, maintaining social connections, pursuing meaningful activities, and seeking professional help when needed.",
    "Here are actionable steps: Start a mood tracker, establish a sleep routine, practice deep breathing twice daily, schedule pleasant activities, reach out to supportive people, limit stressors where possible, and celebrate small victories.",
  ],
  physical: [
    "I'm sorry you're experiencing a headache. Here are some practical steps that might help: 1) Try resting in a quiet, dark room for 15–30 minutes, 2) Apply a cool or warm compress to your forehead or neck (cool for migraines, warm for tension), 3) Stay hydrated — drink a glass of water and avoid caffeine for a bit, 4) Try gentle neck stretches and relaxation breathing, 5) Consider an over-the-counter pain reliever if it's safe for you (follow the label), and 6) If pain is severe, comes on suddenly, or you have other symptoms (fever, stiff neck, vision changes, weakness, confusion), seek medical care right away.",
    "Headaches can come from different causes. You might try: resting, limiting screen time, checking your posture, applying a cold pack, drinking water, and taking an OTC analgesic if appropriate. If this is a new, very intense, or recurring problem, it's a good idea to talk to a healthcare professional.",
    "Here are some gentle self-care tips you can try now: lie down in a dark room, practise slow deep breathing for a few minutes, sip water slowly, and avoid strong smells. If you notice red-flag signs such as a sudden very severe headache, fainting, vomiting, difficulty speaking, or numbness, please seek urgent medical attention.",
    "If headaches are frequent, consider tracking triggers (sleep, food, stress, screens, hydration). Try simple adjustments first: regular sleep, hydration, reduced caffeine, short breaks from screens, and gentle exercise. If they persist, consult your doctor — they can help identify causes and treatments tailored to you.",
  ],
  
  general: [
    "I'm here to help. Could you tell me more about what you're experiencing? That way I can provide specific strategies tailored to your situation.",
    "Thank you for sharing. I want to understand better so I can support you properly. Can you tell me more about what's troubling you?",
    "I appreciate you opening up. Let me know what's been on your mind, and I'll do my best to provide helpful guidance and support.",
    "I hear you. To give you the best help, could you share a bit more about what you're going through? I'm here to listen.",
  ],
  
  encouragement: [
    "You're taking positive steps by reaching out. That takes real courage.",
    "Remember, progress isn't always linear. Small steps forward are still progress.",
    "You're stronger than you realize. You've gotten through difficult times before, and you can do it again.",
    "It's okay to ask for help. Taking care of your mental health is one of the most important things you can do.",
  ],
  
  thanks: [
    "You're very welcome! I'm here anytime you need to talk. How else can I help you today?",
    "I'm glad I could help! Feel free to reach out whenever you need support. Is there anything else on your mind?",
    "You're welcome! Remember, I'm always here for you. What else would you like to discuss?",
    "Happy to help! Don't hesitate to come back if you need anything else. Take care of yourself!",
  ],
};

function generateSupportiveResponse(userMessage) {
  const message = userMessage.toLowerCase();
  
  // Greetings - respond naturally to hello, hi, hey
  if (message.match(/^(hi|hello|hey|hii|helo|hii+|hey+|hlo)\s*[!.?]*$/i)) {
    return supportiveResponses.greetings[Math.floor(Math.random() * supportiveResponses.greetings.length)];
  }
  
  // Check-in responses
  if (message.includes('how are you') || message.includes('whats up') || message.includes("what's up")) {
    return supportiveResponses.checkIn[Math.floor(Math.random() * supportiveResponses.checkIn.length)];
  }
  
  // Thank you responses
  if (message.includes('thank') || message.includes('thanks') || message.includes('appreciate')) {
    return supportiveResponses.thanks[Math.floor(Math.random() * supportiveResponses.thanks.length)];
  }
  
  // Check if the user is seeking advice or suggestions
  const isSeekingAdvice = message.includes('suggest') || message.includes('advice') || 
                          message.includes('help me') || message.includes('what should') ||
                          message.includes('how can') || message.includes('tips') ||
                          message.includes('ways to') || message.includes('ways for') ||
                          message.includes('tell me') || message.includes('give me') ||
                          message.includes('recommend') || message.includes('what to do');
  
  // If seeking advice, prioritize actionable responses
  if (isSeekingAdvice) {
    // Check for specific topics
    if (message.includes('headache') || message.includes('migraine') || message.includes('head pain')) {
      return supportiveResponses.physical[Math.floor(Math.random() * supportiveResponses.physical.length)];
    }
    if (message.includes('stress') || message.includes('overwhelm')) {
      return supportiveResponses.stress[Math.floor(Math.random() * supportiveResponses.stress.length)];
    }
    if (message.includes('anxious') || message.includes('anxiety') || message.includes('worry') || message.includes('panic')) {
      return supportiveResponses.anxiety[Math.floor(Math.random() * supportiveResponses.anxiety.length)];
    }
    if (message.includes('sad') || message.includes('depress') || message.includes('down') || message.includes('hopeless')) {
      return supportiveResponses.sad[Math.floor(Math.random() * supportiveResponses.sad.length)];
    }
    if (message.includes('lonely') || message.includes('alone') || message.includes('isolated') || message.includes('loneliness')) {
      return supportiveResponses.lonely[Math.floor(Math.random() * supportiveResponses.lonely.length)];
    }
    
    // Generic suggestions if no specific topic
    return supportiveResponses.suggestions[Math.floor(Math.random() * supportiveResponses.suggestions.length)];
  }
  
  // Check for specific emotional keywords (without "suggest ways" context)
  if (message.includes('stress') || message.includes('overwhelm') || message.includes('pressure')) {
    return supportiveResponses.stress[Math.floor(Math.random() * supportiveResponses.stress.length)];
  }

  // Physical symptoms handling (headache, migraine, pain)
  if (message.includes('headache') || message.includes('migraine') || message.includes('head pain')) {
    return supportiveResponses.physical[Math.floor(Math.random() * supportiveResponses.physical.length)];
  }
  
  if (message.includes('anxious') || message.includes('anxiety') || message.includes('worry') || message.includes('nervous') || message.includes('panic')) {
    return supportiveResponses.anxiety[Math.floor(Math.random() * supportiveResponses.anxiety.length)];
  }
  
  if (message.includes('sad') || message.includes('depress') || message.includes('down') || message.includes('unhappy') || message.includes('hopeless')) {
    return supportiveResponses.sad[Math.floor(Math.random() * supportiveResponses.sad.length)];
  }
  
  if (message.includes('lonely') || message.includes('alone') || message.includes('isolated') || message.includes('no friends')) {
    return supportiveResponses.lonely[Math.floor(Math.random() * supportiveResponses.lonely.length)];
  }
  
  // Encouragement for positive messages
  if (message.includes('better') || message.includes('good') || message.includes('helped')) {
    return supportiveResponses.encouragement[Math.floor(Math.random() * supportiveResponses.encouragement.length)];
  }
  
  // Default supportive response - general check-in
  return supportiveResponses.general[Math.floor(Math.random() * supportiveResponses.general.length)];
}

module.exports = { generateSupportiveResponse };
