import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAge, validateAdultBirthDate } from './ageGate';

const REFERENCE_TODAY = new Date(2026, 11, 22); // Dec 22, 2026

test('calculateAge handles birthdays before and after reference day accurately', () => {
  assert.equal(calculateAge(2008, 12, 22, REFERENCE_TODAY), 18);
  assert.equal(calculateAge(2008, 12, 23, REFERENCE_TODAY), 17);
  assert.equal(calculateAge(1990, 5, 15, REFERENCE_TODAY), 36);
});

test('validateAdultBirthDate rejects empty, invalid, future, or unchecked inputs', () => {
  const empty = validateAdultBirthDate('', '', '', true, REFERENCE_TODAY);
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const badCalendar = validateAdultBirthDate('2', '30', '1992', true, REFERENCE_TODAY);
  assert.equal(badCalendar.valid, false);
  assert.match(badCalendar.error ?? '', /does not exist/i);

  const unchecked = validateAdultBirthDate('5', '15', '1990', false, REFERENCE_TODAY);
  assert.equal(unchecked.valid, false);
  assert.match(unchecked.error ?? '', /confirmation box/i);

  const future = validateAdultBirthDate('12', '25', '2026', true, REFERENCE_TODAY);
  assert.equal(future.valid, false);
});

test('validateAdultBirthDate allows 18+ adults and blocks under-18 visitors', () => {
  const minor = validateAdultBirthDate('5', '15', '2012', true, REFERENCE_TODAY);
  assert.equal(minor.valid, true);
  assert.equal(minor.isAdult, false);
  assert.equal(minor.age, 14);

  const exactEighteen = validateAdultBirthDate('12', '22', '2008', true, REFERENCE_TODAY);
  assert.equal(exactEighteen.valid, true);
  assert.equal(exactEighteen.isAdult, true);
  assert.equal(exactEighteen.age, 18);

  const adult = validateAdultBirthDate('05', '15', '1990', true, REFERENCE_TODAY);
  assert.equal(adult.valid, true);
  assert.equal(adult.isAdult, true);
  assert.equal(adult.age, 36);
});
