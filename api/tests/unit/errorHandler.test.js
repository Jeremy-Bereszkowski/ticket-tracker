const errorHandler = require('../../src/middleware/errorHandler');

function createMockResponse() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('errorHandler', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    res = createMockResponse();
    next = jest.fn();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    console.error.mockRestore();
  });

  it('handles malformed JSON', () => {
    const err = { type: 'entity.parse.failed' };
    errorHandler(err, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Malformed request: invalid JSON in request body',
    });
    expect(next).not.toHaveBeenCalled();
  });

  it('handles foreign key violations', () => {
    errorHandler({ code: '23503' }, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Referenced resource not found' });
  });

  it('handles unique constraint violations', () => {
    errorHandler({ code: '23505' }, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: 'Resource already exists' });
  });

  it('uses err.status when provided', () => {
    errorHandler({ status: 422, message: 'Unprocessable' }, req, res, next);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unprocessable' });
  });

  it('defaults to 500 for unknown errors', () => {
    errorHandler(new Error('boom'), req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'boom' });
  });
});
