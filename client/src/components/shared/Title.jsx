const Title = ({ title = "Howdy!", description = "This is the chat app called Howdy" }) => {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
    </>
  );
};

export default Title;