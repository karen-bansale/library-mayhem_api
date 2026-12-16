jest.mock('../../src/repositories/question-set.repository', () => ({
  findById: jest.fn(),
  findAll: jest.fn(),
  findAllByHost: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
}));

const questionSetRepository = require('../../src/repositories/question-set.repository');
const questionSetService = require('../../src/services/question-set.service');

describe('question-set.service unit tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('create sets host_id from authenticated user and ignores client host_id', () => {
    const user = { user_id: 10, role: 'HOST' };
    questionSetService.create({ title: 'Set A', host_id: 999 }, user);

    expect(questionSetRepository.create).toHaveBeenCalledWith({
      title: 'Set A',
      host_id: 10,
    });
  });

  test('get throws 404 when question set does not exist', async () => {
    questionSetRepository.findById.mockResolvedValue(null);

    await expect(
      questionSetService.get(123, { user_id: 1, role: 'HOST' })
    ).rejects.toMatchObject({
      status: 404,
      code: 'QUESTION_SET_NOT_FOUND',
    });
  });

  test('update throws 403 when caller is not owner and not ADMIN', async () => {
    questionSetRepository.findById.mockResolvedValue({
      id: 1,
      host_id: 2,
      is_public: false,
    });

    await expect(
      questionSetService.update(1, { title: 'Hacked' }, { user_id: 9, role: 'HOST' })
    ).rejects.toMatchObject({
      status: 403,
    });

    expect(questionSetRepository.update).not.toHaveBeenCalled();
  });

  test('list returns all sets for ADMIN and own sets for HOST', () => {
    questionSetService.list({ user_id: 1, role: 'ADMIN' });
    expect(questionSetRepository.findAll).toHaveBeenCalled();

    questionSetService.list({ user_id: 5, role: 'HOST' });
    expect(questionSetRepository.findAllByHost).toHaveBeenCalledWith(5);
  });
});