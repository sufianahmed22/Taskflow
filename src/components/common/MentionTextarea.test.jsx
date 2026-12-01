import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import MentionTextarea from './MentionTextarea';
import MentionText from './MentionText';

const people = [{ _id: '1', name: 'Ann Lee' }, { _id: '2', name: 'Ben Cole' }];

function Harness({ onPick = () => {}, multiline = true }) {
  const [v, setV] = useState('');
  return <MentionTextarea label="Write" value={v} onChange={setV} onPick={onPick} people={people} multiline={multiline} />;
}
const type = (box, text) => fireEvent.change(box, { target: { value: text, selectionStart: text.length } });

describe('MentionTextarea', () => {
  it('opens a list after @ with the right accessibility roles', () => {
    render(<Harness />);
    const box = screen.getByRole('combobox', { name: 'Write' });
    expect(box).toHaveAttribute('aria-expanded', 'false');
    type(box, 'Hi @');
    expect(box).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { name: 'People you can mention' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(box).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
  });

  it('keyboard: arrows move, Enter picks, and the person is reported', () => {
    const onPick = vi.fn();
    render(<Harness onPick={onPick} />);
    const box = screen.getByRole('combobox');
    type(box, 'Hi @');
    fireEvent.keyDown(box, { key: 'ArrowDown' });
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('Hi @Ben Cole ');
    expect(onPick).toHaveBeenCalledWith(people[1]);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('typing narrows the list; Escape closes it; Enter without a list does nothing special', () => {
    render(<Harness />);
    const box = screen.getByRole('combobox');
    type(box, '@be');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.keyDown(box, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    type(box, 'no mention here');
    const ev = fireEvent.keyDown(box, { key: 'Enter' });
    expect(ev).toBe(true); // not prevented, so a form can still be sent
  });

  it('a mouse click picks too, and the single-line version works', () => {
    const onPick = vi.fn();
    render(<Harness onPick={onPick} multiline={false} />);
    const box = screen.getByRole('combobox');
    expect(box.tagName).toBe('INPUT');
    type(box, '@an');
    fireEvent.mouseDown(screen.getByRole('option', { name: 'Ann Lee' }));
    expect(box.value).toBe('@Ann Lee ');
    expect(onPick).toHaveBeenCalledWith(people[0]);
  });
});

describe('MentionText', () => {
  it('highlights names and shows other text as plain text', () => {
    const { container } = render(<p><MentionText text="Hi @Ann Lee <b>bold</b>" people={people} /></p>);
    expect(container.querySelectorAll('span')).toHaveLength(1);
    expect(container.querySelector('span')).toHaveTextContent('@Ann Lee');
    expect(container.querySelector('b')).toBeNull();
    expect(container).toHaveTextContent('Hi @Ann Lee <b>bold</b>');
  });
});
