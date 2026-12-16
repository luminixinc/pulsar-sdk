import { Pulsar } from '../src/pulsar';
import { beforeEach, describe, expect, jest, test } from '@jest/globals';

describe('Pulsar.mail', () => {
  let pulsar;

  beforeEach(() => {
    pulsar = new Pulsar();
    pulsar._send = jest.fn().mockResolvedValue(undefined);
  });

  it('sends email with only "to" recipients', async () => {
    await pulsar.mail(['to@example.com'], null, null, null, null);
    expect(pulsar._send).toHaveBeenCalledWith({
      type: 'mail',
      data: {
        to: ['to@example.com']
      }
    });
  });

  it('sends email with all parameters filled', async () => {
    await pulsar.mail(
      ['to@example.com'],
      ['cc@example.com'],
      ['/path/to/file.pdf'],
      'Test Subject',
      'Test Body'
    );
    expect(pulsar._send).toHaveBeenCalledWith({
      type: 'mail',
      data: {
        to: ['to@example.com'],
        cc: ['cc@example.com'],
        attach: ['/path/to/file.pdf'],
        subject: 'Test Subject',
        body: 'Test Body'
      }
    });
  });

  it('handles empty arrays and blank strings gracefully', async () => {
    await pulsar.mail([], [], [], '', '');
    expect(pulsar._send).toHaveBeenCalledWith({
      type: 'mail',
      data: {}
    });
  });

  it('handles undefined inputs safely', async () => {
    await pulsar.mail(undefined, undefined, undefined, undefined, undefined);
    expect(pulsar._send).toHaveBeenCalledWith({
      type: 'mail',
      data: {}
    });
  });

  it('handles mixed defined and undefined inputs correctly', async () => {
    await pulsar.mail(['user@example.com'], undefined, ['/tmp/file.pdf'], undefined, 'Hello!');
    expect(pulsar._send).toHaveBeenCalledWith({
      type: 'mail',
      data: {
        to: ['user@example.com'],
        attach: ['/tmp/file.pdf'],
        body: 'Hello!'
      }
    });
  });

  describe('isHtml', () => {
    it.each([
      [true, 'TRUE'],
      [false, 'FALSE'],
      ['TRUE', 'TRUE'],
      ['FALSE', 'FALSE'],
      ['true', 'TRUE'],
      ['True', 'TRUE'],
      ['false', 'FALSE'],
      ['fAlSe', 'FALSE'],
    ])('normalizes %p to %p', async (input, expected) => {
      await pulsar.mail(['to@example.com'], null, null, 'Subject', '<p>Hi</p>', input);
      expect(pulsar._send).toHaveBeenCalledWith({
        type: 'mail',
        data: {
          to: ['to@example.com'],
          subject: 'Subject',
          body: '<p>Hi</p>',
          isHtml: expected
        }
      });
    });

    it.each([undefined, null])('omits the isHtml key when it is %p', async (input) => {
      await pulsar.mail(['to@example.com'], null, null, null, 'Body', input);
      expect(pulsar._send).toHaveBeenCalledWith({
        type: 'mail',
        data: {
          to: ['to@example.com'],
          body: 'Body'
        }
      });
    });

    it('sends isHtml on its own when every other argument is empty', async () => {
      await pulsar.mail(undefined, undefined, undefined, undefined, undefined, false);
      expect(pulsar._send).toHaveBeenCalledWith({
        type: 'mail',
        data: { isHtml: 'FALSE' }
      });
    });

    it.each([1, 0, 'yes', '', ' true', {}, []])('rejects %p without sending', async (input) => {
      await expect(
        pulsar.mail(['to@example.com'], null, null, null, 'Body', input)
      ).rejects.toThrow('isHtml');
      expect(pulsar._send).not.toHaveBeenCalled();
    });
  });
});
