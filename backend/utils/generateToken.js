const generateToken = (res, user) => {
  const token = user.taoToken()

  res.cookie('jwt', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 ngày
  })

  return token
}

export default generateToken
