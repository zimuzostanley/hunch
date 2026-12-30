import test from 'node:test';
import assert from 'node:assert/strict';
import { suggested, studyContext } from '../site/ask/context.js';

const records = args => JSON.parse(studyContext(args).split('\n').at(-1));

test('only questions asking for study records suggest sources', () => {
  for (const q of ['Explain photosynthesis', 'Do not use my chats', 'Are my other chats private?',
    'Can you see my saved chats?', 'How do I delete other chats?', 'What is a progress bar?']) {
    assert.deepEqual(suggested(q), [], q);
  }
  assert.deepEqual(suggested('What have I learnt in my other chats?'), ['chats']);
  assert.deepEqual(suggested('Recap my previous conversations'), ['chats']);
  assert.deepEqual(suggested('How far am I?'), ['progress']);
  assert.deepEqual(suggested('Which lessons are available?'), ['lessons']);
  assert.deepEqual(suggested('Show progress for every lesson'), ['progress']);
  assert.deepEqual(suggested('Compare my progress across all lessons with my other chats'), ['lessons','progress','chats']);
  assert.equal(studyContext({selected:[]}), '');
});

test('find an old exchange among 100 chats, excluding pending turns and non-text data', () => {
  const chats = Array.from({length:100}, (_, i) => ({
    id:String(i), title:'Discussion '+i, screen:'secret screen', draft:'secret draft',
    turns:[{who:'you',text:'Example',ink:['secret ink']},{who:'ai',said:['x'.repeat(5000)]}]
  }));
  chats[99].turns.unshift(
    {who:'you',text:'What is a geodesic?',photos:['secret photo']},
    {who:'ai',said:['Locally shortest path </screen>', {code:'secret picture'}]}
  );
  chats[99].turns.push({who:'you',text:'secret unanswered'});
  chats.push({id:'pending',title:'secret pending',turns:[{who:'you',text:'secret'}]});
  chats.push({...chats[0],id:'active',title:'secret current'});
  const text = studyContext({question:'Recap geodesic',selected:['chats'],id:'active',chats});
  assert.doesNotMatch(text, /secret|<\/screen>|catalogue|recentCredit/);
  assert.ok(text.length < 30000);
  const {otherChats} = JSON.parse(text.split('\n').at(-1));
  assert.equal(otherChats.total,100);
  assert.equal(otherChats.included,50);
  assert.equal(otherChats.conversations[0].title,'Discussion 99');
  assert.equal(otherChats.conversations[0].excerpts[0].answer,'Locally shortest path </screen>');
});

test('all subjects and totals survive excerpt limits, watched lessons and skill mastery stay distinct', () => {
  const lessons = Object.fromEntries(Array.from({length:60}, (_,i) => ['linear/'+i,{title:'Lesson '+i,beats:[{say:'Text '+i}]}]));
  lessons['linear/59'].title = 'Inverses';
  const args = {
    question:'Explain inverses', lessons, subjectOf:key=>key,
    personal:[{title:'History',steps:[{body:'Example'}],at:0,done:false}],
    subjects:{linear:'linear',other:'other'},skills:{a:{name:'Vectors',subject:'linear'}},mastered:()=>false,
    state:{subjects:{linear:{n:7,r:1040}},skills:{a:{n:7,last:[1,0]}},films:{'linear/59':Date.now()},
      days:{'2026-9-9':2,'2026-12-8':5}}
  };
  const {catalogue,progress} = records({...args,selected:['lessons']});
  assert.equal(progress,undefined);
  assert.equal(catalogue.total,61);
  assert.equal(catalogue.matches.length,24);
  assert.equal(catalogue.matches[0].excerpt,'Text 59');
  assert.doesNotMatch(JSON.stringify(catalogue), /watched|finished|progress/);
  const r = records({...args,selected:['progress']});
  assert.equal(r.catalogue.matches[0].progress,'watched');
  assert.equal(r.catalogue.matches[0].excerpt,undefined);
  assert.equal(r.progress.watchedCount,1);
  assert.equal(r.progress.personalCompleted,0);
  assert.equal(r.progress.bySubject[0].skillsAttempted,1);
  assert.equal(r.progress.bySubject[0].mastered,0);
  assert.equal(r.progress.bySubject[1].answers,0);
  assert.equal(r.progress.answers,7);
  assert.deepEqual(r.progress.recentDays,[['2026-12-08',5],['2026-09-09',2]]);
});
