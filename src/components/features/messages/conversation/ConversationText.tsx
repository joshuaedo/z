"use client";
import { ZoomableImage } from "@/components/ui/Image";
import Modal from "@/components/ui/Modal";
import { ExtendedMessage } from "@/types/db";
import { MessageRequest } from "@/validators/message";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useState } from "react";

interface FetchedMessageProps {
  fetchedMessage: ExtendedMessage;
}

interface SentMessageProps {
  sentMessage: MessageRequest;
}

interface MessageDisplayProps {
  message: ExtendedMessage | MessageRequest;
  isAuthor: boolean;
  isSending?: boolean;
}

const MessageDisplay: React.FC<MessageDisplayProps> = ({
  message,
  isAuthor,
  isSending = false,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const toggleModal = () => {
    setIsModalOpen((prevIsModalOpen) => !prevIsModalOpen);
  };

  const text = message?.text?.trim();
  const isTextEmpty = text === "";

  const imageUrl = message?.image?.trim();
  const isImageUrlEmpty = imageUrl === "";

  return (
    <div className={`flex ${isAuthor ? "justify-end" : "justify-start"}`}>
      <div
        className={`gap-1.5 flex flex-col max-w-[70%] md:max-w-[60%] ${
          isAuthor ? "flex-end" : "flex-start"
        }`}
      >
        {text && !isTextEmpty && (
          <div className={`flex ${isAuthor ? "justify-end" : "justify-start"}`}>
            <p
              className={`max-w-lg h-fit w-fit py-2 px-4 text-white ${isSending ? "opacity-70 animate-pulse" : ""} ${
                isAuthor
                  ? "message-gradient rounded-l-3xl rounded-br-3xl rounded-tr-sm"
                  : "bg-zinc-400 dark:bg-zinc-600 rounded-r-3xl rounded-bl-3xl rounded-tl-sm"
              }`}
            >
              {text}
            </p>
          </div>
        )}
        {imageUrl && !isImageUrlEmpty && (
          <Image
            onClick={toggleModal}
            src={imageUrl}
            height={200}
            width={200}
            alt={`Image from ${message?.authorId}`}
            className={`rounded-lg cursor-pointer ${isSending ? "opacity-70 animate-pulse" : ""}`}
          />
        )}
      </div>

      {isModalOpen && imageUrl && !isImageUrlEmpty && (
        <Modal
          modalContainer="max-w-full"
          showMax={false}
          toggleModal={toggleModal}
          isModalInterceptor={false}
        >
          <div className="pt-8 w-full h-full">
            <ZoomableImage
              src={imageUrl}
              height={1000}
              width={1000}
              alt={`Fullscreen Image from ${message?.authorId}`}
              className="rounded-lg w-full h-full object-contain"
            />
          </div>
        </Modal>
      )}
    </div>
  );
};

const FetchedMessage = ({ fetchedMessage: message }: FetchedMessageProps) => {
  const { data: session } = useSession();
  const loggedInUser = session?.user;
  const loggedInUserIsAuthor = message?.authorId === loggedInUser?.id;

  return message?.authorId ? (
    <MessageDisplay message={message} isAuthor={loggedInUserIsAuthor} />
  ) : (
    <></>
  );
};

const SentMessage = ({ sentMessage: message }: SentMessageProps) => {
  return message?.authorId ? (
    <MessageDisplay message={message} isAuthor={true} isSending={true} />
  ) : (
    <></>
  );
};

export { FetchedMessage, SentMessage };
