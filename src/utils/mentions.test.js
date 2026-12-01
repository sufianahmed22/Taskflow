import { describe, it, expect } from 'vitest';
import { activeMention, filterPeople, insertMention, mentionIdsFor, splitMentions, peopleFromMembers } from './mentions';

const people = [
  { _id: '1', name: 'Ann Lee' },
  { _id: '2', name: 'Annabel Ray' },
  { _id: '3', name: 'Ben Cole' },
  { _id: '4', name: 'Lee Wong' },
];

describe('mentions helpers', () => {
  it('finds the word being typed after @', () => {
    expect(activeMention('hello @an', 9)).toEqual({ start: 6, query: 'an' });
    expect(activeMention('@', 1)).toEqual({ start: 0, query: '' });
    expect(activeMention('mail me@home', 12)).toBeNull(); // an email address is not a mention
    expect(activeMention('hello @Ann Lee and', 18)).toBeNull();
  });
  it('filters by first letters of any word, then by contains', () => {
    expect(filterPeople(people, 'an').map((p) => p._id)).toEqual(['1', '2']);
    expect(filterPeople(people, 'lee').map((p) => p._id)).toEqual(['1', '4']);
    expect(filterPeople(people, '').length).toBe(4);
    expect(filterPeople(people, 'zzz')).toEqual([]);
    expect(filterPeople(people, '', 2)).toHaveLength(2);
  });
  it('inserts the full name and moves the cursor', () => {
    const m = activeMention('Hi @be', 6);
    expect(insertMention('Hi @be', m, people[2])).toEqual({ text: 'Hi @Ben Cole ', caret: 13 });
    const mid = activeMention('Hi @be there', 6);
    expect(insertMention('Hi @be there', mid, people[2]).text).toBe('Hi @Ben Cole  there');
  });
  it('sends only people who are still written in the text, once each, at most 10', () => {
    expect(mentionIdsFor('Hi @Ben Cole', [people[2], people[0]])).toEqual(['3']);
    expect(mentionIdsFor('@Ben Cole @Ben Cole', [people[2], people[2]])).toEqual(['3']);
    const many = Array.from({ length: 12 }, (_, i) => ({ _id: String(i), name: `P${i}` }));
    expect(mentionIdsFor(many.map((p) => `@${p.name}`).join(' '), many)).toHaveLength(10);
  });
  it('splits a message so the longest name wins and nothing becomes HTML', () => {
    const parts = splitMentions('Hi @Ann Lee, and @Ann! <b>x</b>', people);
    expect(parts.filter((p) => p.mention).map((p) => p.text)).toEqual(['@Ann Lee']);
    expect(parts.map((p) => p.text).join('')).toBe('Hi @Ann Lee, and @Ann! <b>x</b>');
    expect(splitMentions('Hi @Annabel Ray', people).filter((p) => p.mention).map((p) => p.text)).toEqual(['@Annabel Ray']);
    expect(splitMentions('plain', [])).toEqual([{ text: 'plain', mention: false }]);
    expect(splitMentions('', people)).toEqual([{ text: '', mention: false }]);
  });
  it('lists workspace people without yourself or the SuperAdmin', () => {
    const members = [
      { userId: { _id: 'me', name: 'Me' } },
      { userId: { _id: 'a', name: 'Ann' } },
      { userId: { _id: 's', name: 'Super', isSuperAdmin: true } },
      { userId: null },
    ];
    expect(peopleFromMembers(members, 'me').map((p) => p._id)).toEqual(['a']);
  });
});
