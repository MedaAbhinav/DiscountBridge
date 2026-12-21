@REM Maven wrapper for DiscountBridge
@REM Uses pre-downloaded Maven from .m2 wrapper cache

@echo off
SET JAVA_HOME=C:\Program Files\Java\jdk-22
SET MVN_CMD=C:\Users\abhin\.m2\wrapper\dists\apache-maven-3.9.6-bin\3311e1d4\apache-maven-3.9.6\bin\mvn.cmd

IF EXIST "%MVN_CMD%" (
    "%MVN_CMD%" %*
) ELSE (
    echo Maven not found. Please install Maven or run: mvn %*
    exit /b 1
)
