import { jest } from '@jest/globals';
import { pluginPathsFor } from '../widgets/plugin-paths.js';

describe('pluginPathsFor', () => {
  it('uses an explicit plugins list unchanged', () => {
    const config = { plugins: ['./custom/thing.js'], panels: [{ widgets: [{ type: 'clock' }] }] };
    expect(pluginPathsFor(config)).toEqual(['./custom/thing.js']);
  });

  it('derives one path per unique widget type, in order', () => {
    const config = {
      panels: [
        { widgets: [{ type: 'playlist' }] },
        { widgets: [{ type: 'clock' }, { type: 'playlist' }, { type: 'daydate' }] }
      ]
    };
    expect(pluginPathsFor(config)).toEqual([
      './widgets/playlist.js',
      './widgets/clock.js',
      './widgets/daydate.js'
    ]);
  });

  it('does not load playlist item types as widgets', () => {
    const config = { panels: [{ widgets: [{ type: 'playlist', items: [{ type: 'xkcd' }] }] }] };
    expect(pluginPathsFor(config)).toEqual(['./widgets/playlist.js']);
  });

  it('handles missing panels, widgets and types', () => {
    expect(pluginPathsFor({})).toEqual([]);
    expect(pluginPathsFor({ panels: [{}, { widgets: [{}] }] })).toEqual([]);
  });

  it('skips type names that could escape the widgets folder', () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const config = {
      panels: [{
        widgets: [
          { type: '../secrets' },
          { type: 'https://evil.example/x' },
          { type: 'Clock' },
          { type: 'moon' }
        ]
      }]
    };
    expect(pluginPathsFor(config)).toEqual(['./widgets/moon.js']);
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
  });
});
