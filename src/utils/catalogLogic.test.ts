import test from 'node:test';
import assert from 'node:assert/strict';
import { ALBUMS, TRACKS } from '../data/catalog';
import {
  filterAlbums,
  filterTracks,
  formatDuration,
  formatPlays,
  getTopTenTracks,
} from './catalogLogic';

test('filterAlbums filters by genre, origin, and accent-insensitive query', () => {
  const all = filterAlbums(ALBUMS, 'TUDO', 'Todos', '');
  assert.equal(all.length, ALBUMS.length);

  const trapIntl = filterAlbums(ALBUMS, 'TRAP', 'Internacional', '');
  assert.equal(trapIntl.length, 1);
  assert.equal(trapIntl[0].id, 'alb-cromo');

  const sabotage = filterAlbums(ALBUMS, 'TUDO', 'Todos', 'compromisso');
  assert.equal(sabotage.length, 1);
  assert.equal(sabotage[0].artist, 'Sabotage');

  const estudioNoAccent = filterAlbums(ALBUMS, 'TUDO', 'Todos', 'estudio');
  assert.ok(estudioNoAccent.some((a) => a.id === 'alb-brutalist'));
});

test('filterTracks filters across title, artist, genre, and origin', () => {
  const drillNacional = filterTracks(TRACKS, 'DRILL', 'Nacional', '');
  assert.equal(drillNacional.length, 1);
  assert.equal(drillNacional[0].title, 'Doberman Solto');

  const searchMetro = filterTracks(TRACKS, 'TUDO', 'Todos', 'metro');
  assert.ok(searchMetro.length >= 2);
});

test('getTopTenTracks returns ordered Top 10 tracks', () => {
  const top10 = getTopTenTracks(TRACKS, 'Todos');
  assert.equal(top10.length, 10);
  assert.equal(top10[0].topRank, 1);
  assert.equal(top10[9].topRank, 10);

  const topIntl = getTopTenTracks(TRACKS, 'Internacional');
  assert.ok(topIntl.every((t) => t.origin === 'Internacional'));
  assert.ok(topIntl[0].plays >= topIntl[1].plays);
});

test('formatDuration and formatPlays format cleanly', () => {
  assert.equal(formatDuration(194), '3:14');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatDuration(-5), '0:00');
  assert.equal(formatPlays(4820400), '4,8M');
  assert.equal(formatPlays(8500), '9K');
});
