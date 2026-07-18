from abc import ABC, abstractmethod


class EmailService(ABC):
    @abstractmethod
    def send(self, to: str, subject: str, body: str) -> None:
        ...


class ConsoleEmailService(EmailService):
    """Implémentation de développement : affiche l'email dans les logs au lieu de l'envoyer réellement.
    À remplacer par une vraie implémentation SMTP (ex: SendGridEmailService) quand des identifiants
    seront disponibles — aucun autre fichier du projet n'aura besoin de changer."""

    def send(self, to: str, subject: str, body: str) -> None:
        print(f"\n{'='*50}\n📧 EMAIL SIMULÉ\nÀ : {to}\nSujet : {subject}\n\n{body}\n{'='*50}\n")


def get_email_service() -> EmailService:
    return ConsoleEmailService()